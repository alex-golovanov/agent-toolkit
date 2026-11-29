import { expect, test } from "bun:test";
import { getMethod, listMethod } from "../contract.js";
import { codexAccounts, panelAccount } from "../panel-usage.js";

const weekly = {
  label: "Weekly limit",
  kind: "weekly",
  usedPercent: 90,
  resetsAt: "2026-12-06T12:20:00.000Z",
};

test("prefer the weekly window and expose quota fields without account identifiers", () => {
  expect(
    panelAccount("Codex", {
      accountKey: "private",
      usage: {
        status: "ok",
        accountEmail: "private@example.test",
        windows: [{ label: "Session limit", usedPercent: 14 }, weekly],
      },
    }),
  ).toEqual({ provider: "Codex", used: 90, resetAt: weekly.resetsAt, windowLabel: weekly.label });
  expect(panelAccount("Qwen", { usage: { status: "expired" } }).used).toBeNull();
});

test("reads local and shared Codex sources, skips other providers and deduplicates accounts", async () => {
  const calls = [];
  const inventories = {
    "provider-codex": [
      { id: "main", providerId: "codex", scope: { kind: "host", hostId: "local" } },
      { id: "remote", providerId: "codex", scope: { kind: "host", hostId: "another" } },
    ],
    pool: [
      { id: "duplicate", providerId: "codex", scope: { kind: "shared" } },
      { id: "second", providerId: "codex", scope: { kind: "shared" } },
      { id: "other", providerId: "acp-opencode", scope: { kind: "shared" } },
    ],
  };
  const accounts = await codexAccounts(
    {
      sdk: {
        plugins: {
          experimental_discoverRpc: async () =>
            ["provider-codex", "pool", "qwen-usage"].map((pluginId) => ({ pluginId })),
          callRpc: async ({ pluginId, method, input, outputSchema }) => {
            if (method === listMethod)
              return outputSchema.parse({ resources: inventories[pluginId] });
            expect(method).toBe(getMethod);
            calls.push(input);
            const second = input.resourceId === "second";
            return outputSchema.parse({
              accountKey: second ? "second-account" : "first-account",
              usage: {
                status: "ok",
                windows: [{ ...weekly, usedPercent: second ? 12 : 90 }],
              },
            });
          },
        },
      },
    },
    "local",
    false,
  );
  expect(calls).toEqual([
    { resourceId: "main", refresh: false },
    { resourceId: "duplicate", refresh: false },
    { resourceId: "second", refresh: false },
  ]);
  expect(accounts.map(({ used }) => used)).toEqual([90, 12]);
});
