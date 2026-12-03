import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { homedir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { browserScript } from "./browser.js";
import { listMethod, getMethod, panelContract, contract } from "./contract.js";
import { codexAccounts, panelAccount } from "./panel-usage.js";

const resourceId = "qwen-weekly";
const fields = { accountEmail: null, planLabel: null, plan: null };
const execute = promisify(execFile);
const lastReadingKey = "weekly-reading";

export function toMeasurement(result, observedAt = Date.now()) {
  if (result?.status === "signed-out") {
    return { accountKey: null, observedAt: null, usage: { ...fields, status: "expired" } };
  }
  if (
    result?.status === "ok" &&
    Number.isFinite(result.remainingPercent) &&
    result.remainingPercent >= 0 &&
    result.remainingPercent <= 100 &&
    Number.isSafeInteger(result.resetAt) &&
    result.resetAt > observedAt &&
    result.resetAt <= 8_640_000_000_000_000
  ) {
    const accountId =
      typeof result.accountId === "string" &&
      /^[A-Za-z0-9][A-Za-z0-9_-]{1,127}$/.test(result.accountId)
        ? result.accountId
        : null;
    return {
      accountKey: accountId === null ? null : "qwen:" + accountId,
      observedAt,
      usage: {
        ...fields,
        status: "ok",
        windows: [
          {
            id: "weekly",
            kind: "weekly",
            label: "Weekly",
            usedPercent: 100 - result.remainingPercent,
            resetsAt: new Date(result.resetAt).toISOString(),
            model: null,
            cost: null,
          },
        ],
      },
    };
  }
  return unavailable("Qwen didn’t return a usable weekly balance.");
}

function unavailable(message) {
  return { accountKey: null, observedAt: null, usage: { ...fields, status: "error", message } };
}

async function collect(profileId, signal) {
  const command = join(homedir(), ".local", "bin", "ego-browser");
  const { stdout, stderr } = await execute(
    command,
    ["nodejs", "-e", browserScript(profileId, randomUUID())],
    {
      timeout: 35_000,
      maxBuffer: 32 * 1024,
      signal,
    },
  );
  return readCollectorOutput(stdout, stderr);
}

export function readCollectorOutput(stdout, stderr) {
  const result = (stdout + "\n" + stderr)
    .split("\n")
    .find((line) => line.startsWith("BB_QWEN_USAGE "));
  if (!result) return unavailable("Ego Browser didn’t return a Qwen reading.");
  return toMeasurement(JSON.parse(result.slice("BB_QWEN_USAGE ".length)));
}

export function registerUsage(bb, readUsage = collect) {
  const settings = bb.settings.define({
    profileId: {
      type: "string",
      label: "Ego profile ID",
      default: "",
    },
    hostId: {
      type: "string",
      label: "BB machine ID (optional when there is one local machine)",
      default: "",
    },
  });
  let activeProfile = "";
  let last;
  let lastFailure;
  let pending;
  const lifetime = new AbortController();
  bb.onDispose(() => lifetime.abort());

  const profiles = async () => {
    const { profileId } = await settings.get();
    const current = profileId.trim();
    if (current !== activeProfile) {
      activeProfile = current;
      last = undefined;
      lastFailure = undefined;
      pending?.controller.abort();
      pending = undefined;
    }
    return current;
  };

  async function getMachine() {
    const { hostId } = await settings.get();
    const machines = (await bb.sdk.hosts.list()).filter(
      (host) => host.type === "persistent" && host.machineProviderId === null,
    );
    return hostId.trim()
      ? machines.find((host) => host.id === hostId.trim())
      : machines.length === 1
        ? machines[0]
        : undefined;
  }

  async function getReading(refresh) {
    const profileId = await profiles();
    if (!profileId) {
      return {
        accountKey: null,
        observedAt: null,
        usage: { ...fields, status: "unauthenticated" },
      };
    }
    if (!refresh) {
      if (!last) {
        const saved = await bb.storage.kv.get(lastReadingKey);
        if (!last && saved?.profileId === profileId && activeProfile === profileId) {
          const { measurement } = saved;
          last = {
            ...measurement,
            usage: { ...measurement.usage, accountEmail: null },
          };
        }
      }
      const reset = last?.usage.windows?.[0]?.resetsAt;
      const valid = reset && Date.parse(reset) > Date.now() ? last : undefined;
      return valid ?? lastFailure ?? unavailable("Waiting for the first Qwen usage reading.");
    }
    if (pending) return pending.promise;
    const controller = new AbortController();
    const signal = AbortSignal.any([lifetime.signal, controller.signal]);
    const promise = Promise.resolve()
      .then(() => readUsage(profileId, signal))
      .then(async (reading) => {
        if (signal.aborted) return unavailable("Qwen usage settings changed during refresh.");
        if (reading.usage.status === "ok") {
          await bb.storage.kv.set(lastReadingKey, { profileId, measurement: reading });
          if (!signal.aborted) last = reading;
        }
        if (!signal.aborted) lastFailure = reading.usage.status === "ok" ? undefined : reading;
        return reading;
      })
      .catch(() => {
        const failure = unavailable("Couldn’t read the dedicated Qwen profile in Ego Browser.");
        if (!signal.aborted) lastFailure = failure;
        return failure;
      })
      .finally(() => {
        if (pending?.promise === promise) pending = undefined;
      });
    pending = { promise, controller };
    return promise;
  }

  bb.background.schedule("refresh-weekly-usage", "*/5 * * * *", async () => {
    const { usage } = await getReading(true);
    if (usage.status === "error") throw new Error(usage.message);
    if (usage.status === "expired") throw new Error("The Qwen session in Ego Browser has expired.");
  });

  bb.rpc.register(panelContract, {
    async getPanelUsage({ refresh }) {
      const [machine, qwen] = await Promise.allSettled([getMachine(), getReading(refresh)]);
      const hostId = machine.status === "fulfilled" ? machine.value?.id : undefined;
      const codex = await codexAccounts(bb, hostId, refresh).catch(() => [
        panelAccount("Codex", null),
      ]);
      return [...codex, panelAccount("Qwen", qwen.status === "fulfilled" ? qwen.value : null)];
    },
  });

  bb.rpc.register(
    contract,
    {
      async [listMethod]() {
        const machine = await getMachine();
        return {
          resources: machine
            ? [
                {
                  id: resourceId,
                  // BB uses the usage source ID as the title for unregistered usage providers.
                  providerId: "Qwen",
                  label: "Qwen",
                  accountKey: null,
                  scope: { kind: "host", hostId: machine.id, hostName: machine.name },
                },
              ]
            : [],
        };
      },
      async [getMethod]({ resourceId: requested, refresh }) {
        if (requested !== resourceId) throw new Error("Qwen usage resource not found.");
        return getReading(refresh);
      },
    },
    {
      experimental_discoverable: true,
      experimental_description:
        "Weekly Qwen subscription quota from a dedicated Ego Browser profile.",
    },
  );
}

export default function qwenUsage(bb) {
  registerUsage(bb);
}
