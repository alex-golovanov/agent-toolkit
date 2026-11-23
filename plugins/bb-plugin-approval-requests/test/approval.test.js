import { describe, expect, test } from "bun:test";
import plugin from "../server.js";

const paid = {
  action: "Generate a cover image",
  paid: {
    service: "Example Image API",
    model: "Image v2",
    sourceAssets: ["cover-reference.webp"],
    submissions: 1,
    retryPolicy: "No retries",
    maximumCost: "$0.25 USD",
  },
};
const other = {
  action: "Restart the preview worker",
  details: "Restart worker one after all active preview jobs finish.",
};

function host(response) {
  let tool;
  let configure;
  const calls = [];
  const signal = new AbortController().signal;
  plugin({
    agents: {
      registerTool(value) {
        tool = value;
      },
      configure(fn) {
        configure = fn;
      },
    },
    ui: {
      requestInput(request, options) {
        calls.push({ request, options });
        return Promise.resolve(response);
      },
    },
  });
  return {
    tool,
    configure,
    calls,
    signal,
    execute: (input) => tool.execute(input, { threadId: "thread-test", signal }),
  };
}

describe("BB approval requests", () => {
  test("registers the tool and returns the user's decision for the exact request", async () => {
    const bb = host({ outcome: "submitted", value: "approved" });
    expect(bb.configure()).toEqual({ tools: [bb.tool.name], skills: [] });
    const result = JSON.parse(await bb.execute(paid));
    expect(result).toEqual({ decision: "approved", request: { ...paid, details: null } });
    expect(bb.calls).toHaveLength(1);

    const { request, options } = bb.calls[0];
    expect(request.threadId).toBe("thread-test");
    expect(request.rendererId).toBe("approval-request");
    expect(options.signal).toBe(bb.signal);
    expect(request.payload).toEqual(result.request);
    const history = request.describeSubmission("approved");
    expect(history.title).toBe("Approved · Generate a cover image");
    expect(history.detail).toContain("Example Image API");
    expect(history.detail).toContain("No retries");
    expect(history.detail).toContain("USD maximum");
  });

  test("returns denial for a non-paid action and names it in the thread", async () => {
    const bb = host({ outcome: "submitted", value: "denied" });
    expect(JSON.parse(await bb.execute(other))).toEqual({
      decision: "denied",
      request: { ...other, paid: null },
    });
    expect(bb.calls[0].request.describeSubmission("denied").title).toBe(
      "Denied · Restart the preview worker",
    );
  });

  test("treats cancellation and malformed responses as unresolved", async () => {
    for (const response of [
      { outcome: "cancelled", reason: "timeout" },
      { outcome: "submitted", value: { approved: true } },
    ]) {
      const bb = host(response);
      expect(JSON.parse(await bb.execute(other)).decision).toBe("unresolved");
      expect(bb.calls[0].request.describeSubmission(response.value).title).toStartWith(
        "No decision recorded",
      );
    }
  });

  test("requires complete scope before showing an approval", async () => {
    const bb = host({ outcome: "submitted", value: "approved" });
    for (const incomplete of [
      { action: other.action },
      { ...paid, paid: { ...paid.paid, maximumCost: " " } },
      { ...paid, paid: { ...paid.paid, submissions: 0 } },
    ]) {
      expect((await bb.execute(incomplete)).isError).toBe(true);
    }
    expect(bb.calls).toHaveLength(0);
  });
});
