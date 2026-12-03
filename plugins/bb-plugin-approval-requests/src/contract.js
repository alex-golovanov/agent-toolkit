const decisions = ["approved", "denied", "dismissed"];
const isThreadId = (value) => typeof value === "string" && /^thr_[a-zA-Z0-9]+$/.test(value);
const isRequestId = (value) => typeof value === "string" && /^[a-f0-9-]{36}$/.test(value);

function schema(check, message) {
  return {
    "~standard": {
      version: 1,
      vendor: "approval-requests",
      validate: (value) => (check(value) ? { value } : { issues: [{ message }] }),
    },
  };
}

export const approvalTag = (threadId) => "approvals:" + threadId;

export const approvalContract = {
  list: {
    input: schema(isThreadId, "Provide a BB thread ID."),
    output: schema(Array.isArray, "Expected a list of approval requests."),
    tags: (threadId) => [approvalTag(threadId)],
  },
  resolve: {
    input: schema(
      (value) =>
        value &&
        isThreadId(value.threadId) &&
        isRequestId(value.id) &&
        decisions.includes(value.decision),
      "Provide a thread, approval ID, and decision.",
    ),
    output: schema(
      (value) => ["closed", "unconfirmed", "unchanged"].includes(value),
      "Expected an approval status.",
    ),
  },
};
