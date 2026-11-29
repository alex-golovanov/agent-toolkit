import { getMethod, listMethod, sourceInventory, sourceMeasurement } from "./contract.js";

export function panelAccount(provider, measurement) {
  const usage = measurement?.usage;
  const windows = usage?.status === "ok" && Array.isArray(usage.windows) ? usage.windows : [];
  const valid = windows.filter(
    (window) => typeof window?.label === "string" && Number.isFinite(window.usedPercent),
  );
  const window =
    valid.find((window) => window.kind === "weekly" || /^(weekly\b|7d\b)/i.test(window.label)) ??
    valid[0];
  return {
    provider,
    used: window ? Math.round(Math.max(0, window.usedPercent)) : null,
    resetAt: typeof window?.resetsAt === "string" ? window.resetsAt : null,
    windowLabel: window?.label ?? null,
  };
}

export async function codexAccounts(bb, hostId, refresh) {
  const { plugins } = bb.sdk;
  const sources = await plugins.experimental_discoverRpc({ method: listMethod });
  const inventories = await Promise.allSettled(
    sources
      .filter((source) => source.pluginId !== "qwen-usage")
      .map(async ({ pluginId }) => ({
        pluginId,
        ...(await plugins.callRpc({
          pluginId,
          method: listMethod,
          input: {},
          outputSchema: sourceInventory,
        })),
      })),
  );
  const resources = inventories.flatMap((inventory) => {
    if (inventory.status !== "fulfilled") return [];
    const { pluginId, resources } = inventory.value;
    return resources
      .filter(
        (resource) =>
          resource.providerId === "codex" &&
          (resource.scope?.kind === "shared" ||
            (resource.scope?.kind === "host" && resource.scope.hostId === hostId)),
      )
      .map((resource) => ({ ...resource, pluginId }));
  });
  const readings = await Promise.allSettled(
    resources.map(({ pluginId, id }) =>
      plugins.callRpc({
        pluginId,
        method: getMethod,
        input: { resourceId: id, refresh },
        outputSchema: sourceMeasurement,
      }),
    ),
  );
  const seen = new Map();
  const accounts = readings.flatMap((result, index) => {
    if (result.status !== "fulfilled") return [];
    const reading = result.value;
    const key = reading.accountKey ?? resources[index].accountKey;
    const account = panelAccount("Codex", reading);
    if (typeof key === "string" && key) {
      const previous = seen.get(key);
      if (previous) {
        if (previous.used === null && account.used !== null) Object.assign(previous, account);
        return [];
      }
      seen.set(key, account);
    }
    return [account];
  });
  return accounts.length ? accounts : [panelAccount("Codex", null)];
}
