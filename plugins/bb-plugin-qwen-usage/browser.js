// This function runs in the Qwen page. Its return value crosses into BB.
export async function fetchInPage() {
  const entitlement = "https://sg-entitlement.qwen.com/api/entitlement/agent/usage";
  if (location.origin !== "https://chat.qwen.ai") return { status: "signed-out" };
  let session;
  try {
    session = JSON.parse(localStorage.getItem("qwen_access_token_state") ?? "null");
  } catch {
    return { status: "signed-out" };
  }
  if (typeof session?.token !== "string" || !(session.expiresAt > Date.now())) {
    return { status: "signed-out" };
  }
  const request = new URL(entitlement);
  const observed = performance
    .getEntriesByType("resource")
    .find((entry) => entry.name.split("?")[0] === entitlement);
  if (observed) {
    const params = new URL(observed.name).searchParams;
    for (const key of ["biz_id", "chat_client", "device", "fr", "pr", "la", "tz", "wv"]) {
      if (params.has(key)) request.searchParams.set(key, params.get(key));
    }
  }
  const response = await fetch(request, {
    headers: { Accept: "application/json", Authorization: "Bearer " + session.token },
    credentials: "omit",
    redirect: "error",
    signal: AbortSignal.timeout(8_000),
  });
  if (response.status === 401) return { status: "signed-out" };
  if (!response.ok) return { status: "error" };
  const result = await response.json();
  if (result.errorCode === "NOT_LOGIN") return { status: "signed-out" };
  if (result.success !== true || !result.data) return { status: "error" };
  const { remainingPercent, resetAt } = result.data;
  if (!Number.isFinite(remainingPercent) || !Number.isSafeInteger(resetAt)) {
    return { status: "error" };
  }
  const accountId =
    typeof window.userId === "string" && /^[A-Za-z0-9][A-Za-z0-9_-]{1,127}$/.test(window.userId)
      ? window.userId
      : null;
  return { status: "ok", remainingPercent, resetAt, accountId };
}

export function browserScript(profileId, runId) {
  const name = JSON.stringify("BB Qwen usage " + runId);
  return `
const task = await taskSpace(${name}, { profileId: ${JSON.stringify(profileId)} });
try {
  const page = task.page("p1");
  await page.goto("https://chat.qwen.ai/settings/usage-billing", { timeout: 12_000 });
  await page.waitForFunction(() =>
    location.origin !== "https://chat.qwen.ai" ||
    (typeof window.userId === "string" && window.userId.length > 0 &&
      performance.getEntriesByType("resource").some((entry) =>
        entry.name.split("?")[0] === "https://sg-entitlement.qwen.com/api/entitlement/agent/usage"
      )), undefined, { timeout: 8_000 }).catch(() => undefined);
  const result = await page.evaluate(${fetchInPage.toString()});
  console.log("BB_QWEN_USAGE " + JSON.stringify(result));
} finally {
  if (task.ownership === "agent") await task.finish({ keep: [] });
}
`;
}
