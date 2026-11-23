import { beforeEach, describe, expect, mock, test } from "bun:test";

const success = mock();
const error = mock();
const promptDocument = await Bun.file(
  new URL("../restart-preview-prompt.md", import.meta.url),
).text();
const prompt = promptDocument.split("```text\n")[1].split("\n```")[0];

const previousRuntime = globalThis.__bbPluginRuntime;
let registration;
try {
  globalThis.__bbPluginRuntime = {
    pluginSdkApp: { definePluginApp: (setup) => setup },
    sonner: { toast: { success, error } },
  };
  const { default: setup } = await import("../dist/app.js");
  setup({
    slots: {
      experimental_threadAction(action) {
        registration = action;
      },
    },
  });
} finally {
  globalThis.__bbPluginRuntime = previousRuntime;
}

function actionFor(threadId, send, archivedAt = null) {
  return registration.item({
    thread: { id: threadId, archivedAt },
    sdk: { threads: { send } },
  });
}

beforeEach(() => {
  success.mockClear();
  error.mockClear();
});

describe("Restart Preview", () => {
  test("registers a header button and hides it for archived threads", () => {
    const send = mock();
    expect(registration.placement).toBe("header");
    expect(actionFor("open-thread", send)?.label).toBe("Restart Preview");
    expect(actionFor("archived-thread", send, 1)).toBeNull();
    expect(send).not.toHaveBeenCalled();
  });

  test("sends just the saved request to the clicked thread using queue mode", async () => {
    const send = mock(async () => ({ delivery: "sent" }));
    const first = actionFor("first-thread", send);
    const second = actionFor("second-thread", send);

    await second.run();
    await first.run();

    expect(send.mock.calls).toEqual(
      ["second-thread", "first-thread"].map((threadId) => [
        {
          threadId,
          mode: "queue-if-active",
          input: [{ type: "text", text: prompt, mentions: [] }],
        },
      ]),
    );
    expect(success).toHaveBeenCalledWith("Preview restart request sent.");
  });

  test("reports when BB queues the request", async () => {
    const send = mock(async () => ({ delivery: "queued" }));
    await actionFor("busy-thread", send).run();
    expect(success).toHaveBeenCalledWith("Preview restart request queued.");
  });

  test("ignores a repeated click while that thread’s request is in flight", async () => {
    const { promise, resolve } = Promise.withResolvers();
    const send = mock(async () => promise);
    const firstClick = actionFor("open-thread", send).run();
    await actionFor("open-thread", send).run();
    expect(send).toHaveBeenCalledTimes(1);

    resolve({ delivery: "sent" });
    await firstClick;
  });

  test("reports an error and allows a retry", async () => {
    const send = mock(async () => ({ delivery: "sent" }));
    send.mockRejectedValueOnce(new Error("Connection lost"));
    const action = actionFor("open-thread", send);

    await action.run();
    expect(error).toHaveBeenCalledWith("Couldn’t send the preview restart request.", {
      description: "Connection lost",
    });
    expect(success).not.toHaveBeenCalled();

    await action.run();
    expect(success).toHaveBeenCalledWith("Preview restart request sent.");
  });
});
