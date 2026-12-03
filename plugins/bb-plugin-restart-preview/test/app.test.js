import { beforeEach, describe, expect, mock, test } from "bun:test";

const success = mock();
const error = mock();
const promptDocument = await Bun.file(
  new URL("../restart-preview-prompt.md", import.meta.url),
).text();
const prompt = promptDocument.split("```text\n")[1].split("\n```")[0];

const effects = [];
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
      useEffect: (effect) => effects.push(effect),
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
    experimental_closePopup: mock(() => true),
    insert: mock(),
    submit: mock(),
  };
}

function renderPickerRoot(target) {
  composer = target;
  hookIndex = 0;
  effects.length = 0;
  return customization.experimental_popups[0].component();
}

function renderPicker(target) {
  const [, search, categories, results] = renderPickerRoot(target).props.children;
  return { search, categories, results };
}

function pickerControl() {
  return {
    ownerDocument: {
      addEventListener: mock(),
      removeEventListener: mock(),
      defaultView: { requestAnimationFrame: mock() },
    },
    closest: () => null,
    isConnected: true,
    focus: mock(),
  };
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

    toolbarButton.props.onClick({ currentTarget: { closest: () => null } });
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
    const { search } = renderPicker(first);
    search.props.onChange({ currentTarget: { value: "  RoCkEt launch  " } });
    const { results } = renderPicker(first);
    expect(results.props.children.map((button) => button.props["aria-label"])).toEqual(["Rocket"]);

    renderPicker(second);
    results.props.children[0].props.onClick({ currentTarget: pickerControl() });
    expect(first.insert.mock.calls).toEqual([["🚀"]]);
    expect(first.experimental_closePopup).not.toHaveBeenCalled();
    expect(first.submit).not.toHaveBeenCalled();
    expect(second.insert).not.toHaveBeenCalled();
  });

  test("opens Feelings and separates hugs, gestures, cameras, and animals", () => {
    const target = draftComposer();
    const { categories, search, results: feelings } = renderPicker(target);
    const buttons = categories.props.children;
    expect(buttons.map((button) => button.props.children)).toEqual([
      "Feelings",
      "Gestures",
      "Symbols",
      "Objects",
      "Animals",
    ]);
    expect(buttons[0].props["aria-pressed"]).toBe(true);
    expect(feelings.props["aria-label"]).toBe("Feelings");
    const glyphs = feelings.props.children.map((button) => button.props.children);
    expect(glyphs.slice(0, 8)).toContain("😡");
    expect(glyphs.slice(0, 8)).toContain("😠");
    expect(glyphs.slice(0, 16)).toContain("🫂");
    expect(glyphs).not.toContain("📷");
    expect(glyphs).not.toContain("🐙");

    buttons[1].props.onClick();
    const { categories: current, results: gestures } = renderPicker(target);
    expect(current.props.children[1].props["aria-pressed"]).toBe(true);
    expect(gestures.props.children.slice(0, 8).map((button) => button.props.children)).toContain(
      "👎",
    );
    expect(gestures.props.children.slice(0, 8).map((button) => button.props.children)).toContain(
      "🤝",
    );

    search.props.onChange({ currentTarget: { value: "camera" } });
    const { results: matches } = renderPicker(target);
    expect(matches.props["aria-label"]).toBe("Emoji search results");
    expect(matches.props.children.map((button) => button.props.children)).toEqual(["📷"]);

    buttons[3].props.onClick();
    const { search: cleared, results: objects } = renderPicker(target);
    expect(cleared.props.value).toBe("");
    const camera = objects.props.children.find((button) => button.props["aria-label"] === "Camera");
    expect(camera.props.children).toBe("📷");
    expect(objects.props.children.map((button) => button.props.children)).not.toContain("🫂");

    buttons[4].props.onClick();
    const { results: animals } = renderPicker(target);
    expect(animals.props.children.at(-1).props.children).toBe("🐙");
    expect(target.insert).not.toHaveBeenCalled();
    expect(target.experimental_closePopup).not.toHaveBeenCalled();
  });

  test("searches all categories including feelings and animals", () => {
    const target = draftComposer();
    const { search } = renderPicker(target);

    search.props.onChange({ currentTarget: { value: "angry" } });
    const { results: anger } = renderPicker(target);
    expect(anger.props.children.map((button) => button.props.children)).toEqual([
      "😡",
      "😠",
      "😤",
      "🤬",
    ]);

    search.props.onChange({ currentTarget: { value: "octopus" } });
    const { results: octopus } = renderPicker(target);
    expect(octopus.props.children.map((button) => button.props.children)).toEqual(["🐙"]);
  });

  test("searches for facepalms and unusual emoji", () => {
    const target = draftComposer();
    const { search, results: grid } = renderPicker(target);
    const glyphs = grid.props.children.map((button) => button.props.children);
    expect(new Set(glyphs).size).toBe(glyphs.length);

    search.props.onChange({ currentTarget: { value: "face palms" } });
    const { results: facepalms } = renderPicker(target);
    expect(facepalms.props.children.map((button) => button.props.children)).toEqual([
      "🤦",
      "🤦‍♀️",
      "🤦‍♂️",
      "🤦🏻",
      "🤦🏼",
      "🤦🏽",
      "🤦🏾",
      "🤦🏿",
    ]);

    search.props.onChange({ currentTarget: { value: "sharks" } });
    const { results: sharks } = renderPicker(target);
    expect(sharks.props.children.map((button) => button.props.children)).toEqual(["🦈"]);
    sharks.props.children[0].props.onClick({ currentTarget: pickerControl() });
    expect(target.insert.mock.calls).toEqual([["🦈"]]);
    expect(target.experimental_closePopup).not.toHaveBeenCalled();

    search.props.onChange({ currentTarget: { value: "disco ball" } });
    const { results: disco } = renderPicker(target);
    expect(disco.props.children.map((button) => button.props.children)).toEqual(["🪩"]);
  });

  test("inserts multiple emoji in order and keeps the picker open", () => {
    const target = draftComposer();
    const { results } = renderPicker(target);
    const [first, second] = results.props.children;
    const firstControl = pickerControl();
    const secondControl = pickerControl();

    first.props.onClick({ currentTarget: firstControl });
    second.props.onClick({ currentTarget: secondControl });

    expect(target.insert.mock.calls).toEqual([[first.props.children], [second.props.children]]);
    expect(target.experimental_closePopup).not.toHaveBeenCalled();
    expect(target.submit).not.toHaveBeenCalled();

    for (const control of [firstControl, secondControl]) {
      const [[afterInsertion]] = control.ownerDocument.defaultView.requestAnimationFrame.mock.calls;
      afterInsertion();
      expect(control.focus).not.toHaveBeenCalled();
    }
  });

  test("blocks BB's editor focus dismissal only during picker insertion", () => {
    const target = draftComposer();
    const root = renderPickerRoot(target);
    const [, , , results] = root.props.children;
    const control = pickerControl();
    const search = pickerControl();
    root.props.ref.current = { contains: (element) => element === search };
    const focusScope = { addEventListener: mock(), removeEventListener: mock() };
    control.closest = () => focusScope;
    const stopImmediatePropagation = mock();
    const editor = {
      matches: (selector) => selector === "[data-promptbox-editor-content] [contenteditable]",
    };

    target.insert.mockImplementation(() => {
      const [[type, handleFocus, capture]] = focusScope.addEventListener.mock.calls;
      expect(type).toBe("focus");
      expect(capture).toBe(true);
      handleFocus({ target: { matches: () => false }, stopImmediatePropagation });
      expect(stopImmediatePropagation).not.toHaveBeenCalled();
      control.ownerDocument.activeElement = editor;
      handleFocus({ target: editor, relatedTarget: search, stopImmediatePropagation });
    });

    results.props.children[0].props.onClick({ currentTarget: control });
    expect(stopImmediatePropagation).toHaveBeenCalledTimes(1);
    expect(control.ownerDocument.addEventListener).not.toHaveBeenCalled();

    const [[afterInsertion]] = control.ownerDocument.defaultView.requestAnimationFrame.mock.calls;
    afterInsertion();
    expect(focusScope.removeEventListener.mock.calls).toEqual(
      focusScope.addEventListener.mock.calls,
    );
    expect(search.focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(control.focus).not.toHaveBeenCalled();
  });

  test("dismisses on clicks in its composer outside the picker and toggles from the toolbar", () => {
    const target = draftComposer();
    const root = renderPickerRoot(target);
    const promptbox = {
      addEventListener: mock(),
      removeEventListener: mock(),
      querySelector: () => root,
    };
    const emoji = { closest: () => null };
    const popup = { closest: () => promptbox, contains: (element) => element === emoji };
    root.props.ref.current = { closest: () => popup };
    const cleanup = effects[0]();
    const [[event, dismiss]] = promptbox.addEventListener.mock.calls;
    expect(event).toBe("pointerdown");

    dismiss({ target: emoji });
    dismiss({ target: { closest: () => true } });
    expect(target.experimental_closePopup).not.toHaveBeenCalled();

    dismiss({ target: { closest: () => null } });
    expect(target.experimental_closePopup).toHaveBeenCalledTimes(1);

    customization.actions[0].component().props.onClick({
      currentTarget: { closest: () => promptbox },
    });
    expect(target.experimental_closePopup).toHaveBeenCalledTimes(2);
    expect(target.experimental_openPopup).not.toHaveBeenCalled();

    cleanup();
    expect(promptbox.removeEventListener).toHaveBeenCalledWith(event, dismiss);
  });

  test("dismisses on Enter without inserting an emoji or submitting the draft", () => {
    const target = draftComposer();
    const { search } = renderPicker(target);
    search.props.onChange({ currentTarget: { value: "thumb up" } });
    const picker = renderPickerRoot(target);
    const stopPropagation = mock();
    const preventDefault = mock();
    const event = { key: "Enter", nativeEvent: {}, stopPropagation, preventDefault };

    picker.props.onKeyDownCapture({ ...event, nativeEvent: { isComposing: true } });
    picker.props.onKeyDownCapture({ ...event, keyCode: 229 });
    expect(target.experimental_closePopup).not.toHaveBeenCalled();
    expect(preventDefault).not.toHaveBeenCalled();

    picker.props.onKeyDownCapture(event);
    expect(target.experimental_closePopup).toHaveBeenCalledTimes(1);
    expect(preventDefault).toHaveBeenCalledTimes(1);
    expect(stopPropagation).toHaveBeenCalledTimes(1);
    expect(target.insert).not.toHaveBeenCalled();
    expect(target.submit).not.toHaveBeenCalled();
  });

  test("supports moving focus from search into the emoji grid and across a row", () => {
    const { search, results } = renderPicker(draftComposer());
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

  test("shows an empty result and still dismisses on Enter", () => {
    const target = draftComposer();
    const { search } = renderPicker(target);
    search.props.onChange({ currentTarget: { value: "xyz987" } });
    const picker = renderPickerRoot(target);
    const [, , , empty] = picker.props.children;
    expect(empty.props.role).toBe("status");
    expect(empty.props.children).toBe("No matching emoji");
    picker.props.onKeyDownCapture({
      key: "Enter",
      nativeEvent: {},
      preventDefault: mock(),
      stopPropagation: mock(),
    });
    expect(target.insert).not.toHaveBeenCalled();
    expect(target.experimental_closePopup).toHaveBeenCalledTimes(1);
  });
});
