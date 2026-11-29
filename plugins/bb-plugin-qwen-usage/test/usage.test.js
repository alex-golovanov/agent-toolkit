import { describe, expect, test } from "bun:test";
import { fetchInPage } from "../browser.js";
import { getMethod, listMethod } from "../contract.js";
import { registerUsage, toMeasurement } from "../server.js";

describe("Qwen usage", () => {
  test("maps percent left and the millisecond reset to a weekly window", () => {
    const reading = toMeasurement(
      { status: "ok", remainingPercent: 96, resetAt: 1796559600000 },
      1795954800000,
    );
    expect(reading.usage.windows[0]).toMatchObject({
      kind: "weekly",
      usedPercent: 4,
      resetsAt: "2026-12-06T12:20:00.000Z",
    });
  });

  test("represents an expired sign-in and rejects an invalid or previous window", () => {
    expect(toMeasurement({ status: "signed-out" }).usage.status).toBe("expired");
    expect(
      toMeasurement({ status: "ok", remainingPercent: 101, resetAt: 200 }, 100).usage.status,
    ).toBe("error");
    expect(
      toMeasurement({ status: "ok", remainingPercent: 1, resetAt: 99 }, 100).usage.status,
    ).toBe("error");
  });

  test("background reads stay passive and manual refresh coalesces", async () => {
    let profileId = "dedicated-profile";
    let hostId = "";
    const local = {
      id: "host_local",
      name: "Local Mac",
      type: "persistent",
      machineProviderId: null,
    };
    const hosts = [local];
    let handlers;
    let attempts = 0;
    let complete;
    const reading = toMeasurement({
      status: "ok",
      remainingPercent: 96,
      resetAt: Date.now() + 60_000,
    });
    registerUsage(
      {
        onDispose() {},
        settings: { define: () => ({ get: async () => ({ profileId, hostId }) }) },
        sdk: { hosts: { list: async () => hosts } },
        rpc: {
          register: (_contract, value) => {
            handlers = value;
          },
        },
      },
      () => {
        attempts += 1;
        return new Promise((resolve) => {
          complete = resolve;
        });
      },
    );
    const request = { resourceId: "qwen-weekly" };
    expect(await handlers[listMethod]()).toEqual({
      resources: [
        {
          id: request.resourceId,
          providerId: "acp-qwen-code",
          label: "Qwen",
          accountKey: null,
          scope: { kind: "host", hostId: local.id, hostName: local.name },
        },
      ],
    });
    expect((await handlers[getMethod]({ ...request, refresh: false })).usage.status).toBe("error");
    expect(attempts).toBe(0);
    const first = handlers[getMethod]({ ...request, refresh: true });
    const second = handlers[getMethod]({ ...request, refresh: true });
    await Promise.resolve();
    await Promise.resolve();
    complete(reading);
    expect(await first).toEqual(reading);
    expect(await second).toEqual(reading);
    expect(await handlers[getMethod]({ ...request, refresh: false })).toEqual(reading);
    expect(attempts).toBe(1);
    profileId = "";
    expect((await handlers[listMethod]()).resources).toHaveLength(1);
    expect((await handlers[getMethod]({ ...request, refresh: true })).usage.status).toBe(
      "unauthenticated",
    );
    expect(attempts).toBe(1);
    hosts.push({ ...local, id: "host_other" });
    expect(await handlers[listMethod]()).toEqual({ resources: [] });
    hostId = local.id;
    expect((await handlers[listMethod]()).resources[0].scope.hostId).toBe(local.id);
  });

  test("the browser request returns quota fields only", async () => {
    const page = {
      location: { origin: "https://chat.qwen.ai" },
      localStorage: {
        getItem: () => JSON.stringify({ token: "fixture", expiresAt: Date.now() + 60_000 }),
      },
      performance: { getEntriesByType: () => [] },
      fetch: async (url, options) => {
        expect(url.href).toBe("https://sg-entitlement.qwen.com/api/entitlement/agent/usage");
        expect(options).toMatchObject({
          credentials: "omit",
          redirect: "error",
          headers: { Authorization: "Bearer fixture" },
        });
        return Response.json({
          success: true,
          data: { remainingPercent: 96, resetAt: 1796559600000, extra: "ignored" },
        });
      },
    };
    // Evaluate the same function with synthetic browser globals and no network.
    const run = Function(...Object.keys(page), "return (" + fetchInPage.toString() + ")();");
    expect(await run(...Object.values(page))).toEqual({
      status: "ok",
      remainingPercent: 96,
      resetAt: 1796559600000,
    });
  });
});
