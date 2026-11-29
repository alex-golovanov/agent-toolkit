import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { homedir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { browserScript } from "./browser.js";
import { listMethod, getMethod, appearanceContract, contract } from "./contract.js";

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
        // Provider Usage renders this string as the account label for a host resource.
        accountEmail: accountId,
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
    showOnlySubscriptions: {
      type: "boolean",
      label: "Show only Qwen and Codex in Provider Usage",
      default: false,
    },
    layout: {
      type: "select",
      label: "Qwen row",
      options: ["text", "bar", "minimal"],
      default: "text",
    },
  });
  let activeProfile = "";
  let last;
  let pending;
  const lifetime = new AbortController();
  bb.onDispose(() => lifetime.abort());

  bb.rpc.register(appearanceContract, {
    async getAppearance() {
      const { showOnlySubscriptions, layout } = await settings.get();
      return { showOnlySubscriptions, layout };
    },
  });

  const profiles = async () => {
    const { profileId } = await settings.get();
    const current = profileId.trim();
    if (current !== activeProfile) {
      activeProfile = current;
      last = undefined;
      pending?.controller.abort();
      pending = undefined;
    }
    return current;
  };

  bb.rpc.register(
    contract,
    {
      async [listMethod]() {
        const { hostId } = await settings.get();
        const machines = (await bb.sdk.hosts.list()).filter(
          (host) => host.type === "persistent" && host.machineProviderId === null,
        );
        const machine = hostId.trim()
          ? machines.find((host) => host.id === hostId.trim())
          : machines.length === 1
            ? machines[0]
            : undefined;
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
      async [getMethod](input) {
        const profileId = await profiles();
        if (input.resourceId !== resourceId) throw new Error("Qwen usage resource not found.");
        if (!profileId) {
          return {
            accountKey: null,
            observedAt: null,
            usage: { ...fields, status: "unauthenticated" },
          };
        }
        if (!input.refresh) {
          if (!last) {
            const saved = await bb.storage.kv.get(lastReadingKey);
            if (saved?.profileId === profileId && activeProfile === profileId)
              last = saved.measurement;
          }
          const reset = last?.usage.windows?.[0]?.resetsAt;
          if (reset && Date.parse(reset) <= Date.now()) last = undefined;
          return last ?? unavailable("Refresh to read Qwen’s weekly balance.");
        }
        if (pending) return pending.promise;
        const controller = new AbortController();
        const signal = AbortSignal.any([lifetime.signal, controller.signal]);
        const promise = readUsage(profileId, signal)
          .then(async (reading) => {
            if (signal.aborted) return unavailable("Qwen usage settings changed during refresh.");
            if (reading.usage.status !== "error") {
              await bb.storage.kv.set(lastReadingKey, { profileId, measurement: reading });
              if (!signal.aborted) last = reading;
            }
            return reading;
          })
          .catch(() => unavailable("Couldn’t read the dedicated Qwen profile in Ego Browser."))
          .finally(() => {
            if (pending?.promise === promise) pending = undefined;
          });
        pending = { promise, controller };
        return promise;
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
