import { beforeEach, describe, expect, mock, test } from "bun:test";

const success = mock();
const error = mock();
const promptDocument = await Bun.file(
  new URL("../restart-preview-prompt.md", import.meta.url),
).text();
const prompt = promptDocument.split("```text\n")[1].split("\n```")[0];

let hookValues = [];
let hookIndex = 0;
const element = (type, props) => ({ type, props });
let composer;
let emojiCommand;
let customization;

const previousRuntime = globalThis.__bbPluginRuntime;
let registration;
try {
  globalThis.__bbPluginRuntime = {
    pluginSdkApp: {
      definePluginApp: (setup) => setup,
      experimental_Icon() {},
      useComposer: () => composer,
    },
    react: {
      useId: () => "search-emoji",
      useRef: (current) => ({ current }),
      useState(initial) {
        const index = hookIndex++;
        hookValues[index] ??= initial;
        return [
          hookValues[index],
          (value) => {
            hookValues[index] = value;
          },
        ];
      },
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
      experimental_registerCommand(value) {
        emojiCommand = value;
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

function draftComposer() {
  return {
    experimental_openPopup: mock(() => true),
    experimental_closePopup: mock(),
    insert: mock(),
    submit: mock(),
  };
}

function renderPicker(target) {
  composer = target;
  hookIndex = 0;
  return customization.experimental_popups[0].component().props.children;
}

beforeEach(() => {
  hookValues = [];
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

describe("Insert emoji", () => {
  test("opens the scope's picker from the toolbar, plus menu, and command palette", () => {
    composer = draftComposer();
    const [action] = customization.actions;
    const [menu] = customization.plusMenu;
    const [popup] = customization.experimental_popups;
    const toolbarButton = action.component();

    expect(toolbarButton.type).toBe("button");
    expect(toolbarButton.props.type).toBe("button");
    expect(toolbarButton.props["aria-label"]).toBe("Insert emoji");
    expect(toolbarButton.props.children.props.name).toBe("restart-preview/smile");
    expect(menu.label).toBe("Insert emoji");
    expect(emojiCommand.title).toBe("Insert emoji");

    toolbarButton.props.onClick();
    menu.run({ composer });
    emojiCommand.run({ composer });

    expect(composer.experimental_openPopup.mock.calls).toEqual([
      [popup.id],
      [popup.id],
      [popup.id],
    ]);
    expect(composer.insert).not.toHaveBeenCalled();
    expect(composer.submit).not.toHaveBeenCalled();
  });

  test("searches by name or keywords and inserts into the picker’s own draft", () => {
    const first = draftComposer();
    const second = draftComposer();
    const [, search] = renderPicker(first);
    search.props.onChange({ currentTarget: { value: "  RoCkEt launch  " } });
    const [, , results] = renderPicker(first);
    expect(results.props.children.map((button) => button.props["aria-label"])).toEqual(["Rocket"]);

    renderPicker(second);
    results.props.children[0].props.onClick();
    expect(first.insert.mock.calls).toEqual([["🚀"]]);
    expect(first.experimental_closePopup).toHaveBeenCalledTimes(1);
    expect(first.submit).not.toHaveBeenCalled();
    expect(second.insert).not.toHaveBeenCalled();
  });

  test("inserts the matched emoji on Enter without submitting the draft", () => {
    const target = draftComposer();
    const [, search] = renderPicker(target);
    search.props.onChange({ currentTarget: { value: "thumb up" } });
    const [, filteredSearch] = renderPicker(target);
    const stopPropagation = mock();
    const preventDefault = mock();
    const event = {
      key: "Enter",
      nativeEvent: { isComposing: true },
      stopPropagation,
      preventDefault,
    };
    filteredSearch.props.onKeyDown(event);
    expect(target.insert).not.toHaveBeenCalled();

    filteredSearch.props.onKeyDown({ ...event, nativeEvent: { isComposing: false } });
    expect(target.insert.mock.calls).toEqual([["👍"]]);
    expect(preventDefault).toHaveBeenCalledTimes(1);
    expect(stopPropagation).toHaveBeenCalledTimes(1);
    expect(target.submit).not.toHaveBeenCalled();
  });

  test("supports moving focus from search into the emoji grid and across a row", () => {
    const [, search, results] = renderPicker(draftComposer());
    const [first, second] = results.props.children;
    const focusFirst = mock();
    const focusSecond = mock();
    const preventDefault = mock();
    first.props.ref({ focus: focusFirst });
    second.props.ref({ focus: focusSecond });

    expect(first.props.tabIndex).toBe(0);
    expect(second.props.tabIndex).toBe(-1);
    search.props.onKeyDown({ key: "ArrowDown", nativeEvent: {}, preventDefault });
    first.props.onKeyDown({ key: "ArrowRight", preventDefault });
    expect(focusFirst).toHaveBeenCalledTimes(1);
    expect(focusSecond).toHaveBeenCalledTimes(1);
  });

  test("shows an empty result without inserting or closing", () => {
    const target = draftComposer();
    const [, search] = renderPicker(target);
    search.props.onChange({ currentTarget: { value: "xyz987" } });
    const [, filteredSearch, empty] = renderPicker(target);
    expect(empty.props.role).toBe("status");
    expect(empty.props.children).toBe("No matching emoji");
    filteredSearch.props.onKeyDown({ key: "Enter", nativeEvent: {} });
    expect(target.insert).not.toHaveBeenCalled();
    expect(target.experimental_closePopup).not.toHaveBeenCalled();
  });
});
