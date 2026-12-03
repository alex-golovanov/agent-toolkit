import { Database } from "bun:sqlite";
import { describe, expect, test } from "bun:test";
import plugin from "../server.js";

const threadId = "thr_approvaltest";
const otherThreadId = "thr_other";
const caller = { experimental_caller: { kind: "client" } };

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

function host(db, send = async () => ({ delivery: "sent" })) {
  let tool;
  let rpc;
  let configure;
  const messages = [];
  plugin({
    storage: {
      database: () => db,
      migrate(database, migrations) {
        if (database.query("PRAGMA user_version").get().user_version) return;
        for (const migration of migrations) database.exec(migration);
        database.exec("PRAGMA user_version = 1");
      },
    },
    rpc: {
      register(_contract, handlers) {
        rpc = handlers;
      },
      experimental_invalidate() {},
    },
    sdk: {
      threads: {
        async send(input) {
          messages.push(input);
          return send(input);
        },
      },
    },
    events: { on() {} },
    log: { warn() {} },
    agents: {
      registerTool(value) {
        tool = value;
      },
      configure(fn) {
        configure = fn;
      },
    },
  });
  return {
    tool,
    configure,
    messages,
    open: (input, target = threadId) => JSON.parse(tool.execute(input, { threadId: target })),
    list: (target = threadId) => rpc.list(target),
    resolve: (id, decision, target = threadId) =>
      rpc.resolve({ threadId: target, id, decision }, caller),
  };
}

describe("BB approval requests", () => {
  test("opens the exact request once and retains it across a plugin reload", () => {
    using db = new Database(":memory:");
    const first = host(db);
    expect(first.configure()).toEqual({ tools: [first.tool.name], skills: [] });
    const opened = first.open(paid);
    expect(opened).toMatchObject({ decision: "pending", request: { ...paid, details: null } });
    expect(first.open(paid).requestId).toBe(opened.requestId);
    const reloaded = host(db);
    expect(reloaded.list()).toEqual([
      { id: opened.requestId, state: "pending", decision: null, request: opened.request },
    ]);
    expect(reloaded.messages).toEqual([]);
  });

  test("sends the saved scope only when the user decides, once per request", async () => {
    using db = new Database(":memory:");
    const bb = host(db);
    const approved = bb.open(paid);
    const denied = bb.open(other);
    expect(await bb.resolve(approved.requestId, "approved", otherThreadId)).toBe("unchanged");
    expect(bb.messages).toHaveLength(0);
    expect(
      await Promise.all([
        bb.resolve(approved.requestId, "approved"),
        bb.resolve(approved.requestId, "approved"),
      ]),
    ).toEqual(["closed", "unchanged"]);
    expect(await bb.resolve(denied.requestId, "denied")).toBe("closed");
    expect(bb.messages).toHaveLength(2);
    expect(bb.messages[0].threadId).toBe(threadId);
    expect(bb.messages[0].input[0].text).toContain("Approved · Generate a cover image");
    expect(bb.messages[0].input[0].text).toContain(approved.requestId);
    expect(bb.messages[0].input[0].text).toContain("No retries · $0.25 USD maximum");
    expect(bb.messages[1].input[0].text).toContain("Denied · Restart the preview worker");
    expect(bb.list()).toEqual([]);
  });

  test("dismisses with no message to the agent", async () => {
    using db = new Database(":memory:");
    const bb = host(db);
    const { requestId } = bb.open(other);
    expect(await bb.resolve(requestId, "dismissed")).toBe("closed");
    expect(await bb.resolve(requestId, "approved")).toBe("unchanged");
    expect(bb.messages).toEqual([]);
    expect(host(db).list()).toEqual([]);
  });

  test("keeps unconfirmed deliveries visible and prevents another submission", async () => {
    using db = new Database(":memory:");
    const first = host(db, async () => {
      throw new Error("Connection lost");
    });
    const { requestId } = first.open(other);
    expect(await first.resolve(requestId, "approved")).toBe("unconfirmed");
    const reloaded = host(db);
    expect(reloaded.list()).toMatchObject([
      { id: requestId, decision: "approved", state: "unconfirmed" },
    ]);
    expect(await reloaded.resolve(requestId, "approved")).toBe("unchanged");
    expect(reloaded.messages).toEqual([]);
    expect(await reloaded.resolve(requestId, "dismissed")).toBe("closed");
    expect(reloaded.list()).toEqual([]);
  });

  test("requires a complete approval scope", () => {
    using db = new Database(":memory:");
    const bb = host(db);
    for (const incomplete of [
      { action: other.action },
      { ...paid, paid: { ...paid.paid, maximumCost: " " } },
      { ...paid, paid: { ...paid.paid, submissions: 0 } },
    ]) {
      expect(bb.tool.execute(incomplete, { threadId }).isError).toBe(true);
    }
    expect(bb.list()).toEqual([]);
  });
});
