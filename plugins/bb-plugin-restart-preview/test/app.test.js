import { beforeEach, describe, expect, mock, test } from "bun:test";

const success = mock();
const error = mock();
const promptDocument = await Bun.file(
  new URL("../restart-preview-prompt.md", import.meta.url),
).text();
const prompt = promptDocument.split("```text\n")[1].split("\n```")[0];

const reviewDocument = await Bun.file(new URL("../face-punch-prompt.md", import.meta.url)).text();
const facePunchPrompt = reviewDocument.split("```text\n")[1].split("\n```")[0];
const setSending = mock();
const replaceDraft = mock();
const submitDraft = mock();
const element = (type, props) => ({ type, props });
let composer;
let sdk;
let customization;

const previousRuntime = globalThis.__bbPluginRuntime;
let registration;
try {
  globalThis.__bbPluginRuntime = {
    pluginSdkApp: {
      definePluginApp: (setup) => setup,
      experimental_Icon() {},
      useComposer: () => composer,
      useSdk: () => sdk,
    },
    react: {
      useRef: (current) => ({ current }),
      useState: (value) => [value, setSending],
    },
    jsxRuntime: { jsx: element, jsxs: element },
    sonner: { toast: { success, error } },
  };
  const { default: setup } = await import("../dist/app.js");
  setup({
    composer: {
      customize(value) {
        customization = value;
      },
    },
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

function facePunchFor(scope, send) {
  composer = { scope, replace: replaceDraft, submit: submitDraft };
  sdk = { threads: { send } };
  return customization.actions[0].component();
}

beforeEach(() => {
  setSending.mockClear();
  replaceDraft.mockClear();
  submitDraft.mockClear();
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

describe("Face Punch", () => {
  test("registers a thread-only composer action with the boxing glove", () => {
    expect(customization.scopes).toEqual(["thread"]);
    expect(customization.actions).toHaveLength(1);
    const button = facePunchFor({ kind: "thread", threadId: "open-thread" }, mock());
    expect(button.type).toBe("button");
    expect(button.props.type).toBe("button");
    expect(button.props.children).toContain("Face Punch");
    const glove = button.props.children[0];
    const { name, className } = glove.props.children.props;
    expect(glove.props["aria-hidden"]).toBe("true");
    expect(name).toBe("restart-preview/boxing-glove");
    expect(className).toContain("size-[22px]");
    expect(className).not.toContain("text-primary");
    expect(facePunchFor({ kind: "new-thread", projectId: "proj" }, mock())).toBeNull();
  });

  test("pulses from the foreground through the accent and honors reduced motion", async () => {
    const send = mock(async () => ({ delivery: "sent" }));
    const button = facePunchFor({ kind: "thread", threadId: "open-thread" }, send);
    const animate = mock();
    button.props.children[0].props.ref.current = { animate };
    const previousMatchMedia = globalThis.matchMedia;
    try {
      globalThis.matchMedia = mock(() => ({ matches: false }));
      await button.props.onClick();
      expect(animate).toHaveBeenCalledTimes(1);
      const [frames, timing] = animate.mock.calls[0];
      expect(frames.map(({ color }) => color)).toEqual([
        "var(--foreground)",
        "var(--primary)",
        "var(--primary)",
        "var(--foreground)",
      ]);
      expect(timing.duration).toBe(420);

      globalThis.matchMedia = mock(() => ({ matches: true }));
      await button.props.onClick();
      expect(animate).toHaveBeenCalledTimes(1);
      expect(send).toHaveBeenCalledTimes(2);
    } finally {
      globalThis.matchMedia = previousMatchMedia;
    }
  });

  test("steers the clicked thread with the saved prompt and leaves its draft alone", async () => {
    const send = mock(async () => ({ delivery: "sent" }));
    const first = facePunchFor({ kind: "thread", threadId: "first-thread" }, send);
    const second = facePunchFor({ kind: "thread", threadId: "second-thread" }, send);
    await second.props.onClick();
    await first.props.onClick();

    expect(send.mock.calls).toEqual(
      ["second-thread", "first-thread"].map((threadId) => [
        {
          threadId,
          mode: "steer-if-active",
          input: [{ type: "text", text: facePunchPrompt, mentions: [] }],
        },
      ]),
    );
    expect(replaceDraft).not.toHaveBeenCalled();
    expect(submitDraft).not.toHaveBeenCalled();
    expect(setSending.mock.calls).toEqual([[true], [false], [true], [false]]);
    expect(success).toHaveBeenCalledWith("Ray review requested.");
  });

  test("ignores a repeated click in flight and reports a queued send", async () => {
    const { promise, resolve } = Promise.withResolvers();
    const send = mock(() => promise);
    const scope = { kind: "thread", threadId: "busy-thread" };
    const firstClick = facePunchFor(scope, send).props.onClick();
    await facePunchFor(scope, send).props.onClick();
    expect(send).toHaveBeenCalledTimes(1);

    resolve({ delivery: "queued" });
    await firstClick;
    expect(success).toHaveBeenCalledWith("Ray review queued.");
  });

  test("reports a failed send and accepts another click", async () => {
    const send = mock(async () => ({ delivery: "sent" }));
    send.mockRejectedValueOnce(new Error("Connection lost"));
    const button = facePunchFor({ kind: "thread", threadId: "open-thread" }, send);

    await button.props.onClick();
    expect(error).toHaveBeenCalledWith("Couldn’t request a Ray review.", {
      description: "Connection lost",
    });
    expect(success).not.toHaveBeenCalled();

    await button.props.onClick();
    expect(success).toHaveBeenCalledWith("Ray review requested.");
  });

  test("contributes the same review instructions for a direct Ray invocation", async () => {
    const { default: plugin } = await import("../dist/server.js");
    const contributeInstructions = mock();
    await plugin({ agents: { contributeInstructions } });
    expect(contributeInstructions).toHaveBeenCalledTimes(1);
    const instructions = contributeInstructions.mock.calls[0][0]();
    expect(instructions).toContain("addresses you directly as Ray");
    expect(instructions).toContain(facePunchPrompt);
  });
});
