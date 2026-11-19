const TAB = "[data-tab-pill]";
const STRIP = '[data-testid="secondary-panel-tab-strip"]';
const PANEL = 'aside[data-surface-tone="sidebar"]';
const MENU = '[role="menu"][aria-label$=" tab actions"][data-state="open"]';
const CLOSE = STRIP + " [data-tab-pill-close]";
const LABEL = "Close all tabs";

export function mountCloseAllTabsMenu(doc, signal) {
  if (signal.aborted) return () => {};
  const view = doc.defaultView;
  let reset = () => {};

  function onContextMenu(event) {
    reset();
    const tab = event.target instanceof view.Element && event.target.closest(TAB);
    const panel = tab && tab.closest(STRIP)?.closest(PANEL);
    if (!panel) return;

    const lifetime = new view.AbortController();
    const listener = { signal: lifetime.signal };
    let item;
    let timer;
    const observer = new view.MutationObserver(addItem);
    reset = () => {
      observer.disconnect();
      view.clearTimeout(timer);
      lifetime.abort();
      item?.remove();
      reset = () => {};
    };

    function addItem() {
      if (item) return;
      const menu = doc.querySelector(MENU);
      if (!menu) return;
      const items = [...menu.querySelectorAll('[role="menuitem"]')];
      if (items.some((entry) => entry.textContent.trim() === LABEL)) {
        reset();
        return;
      }
      const template = items.find(
        (entry) => entry.textContent.trim() === "Close tabs to the right",
      );
      if (!template) return;

      observer.disconnect();
      view.clearTimeout(timer);
      item = doc.createElement("div");
      item.className = template.className;
      item.setAttribute("role", "menuitem");
      item.tabIndex = -1;
      item.textContent = LABEL;
      const canClose = panel.querySelector(CLOSE) !== null;
      if (!canClose) {
        item.setAttribute("data-disabled", "");
        item.setAttribute("aria-disabled", "true");
      }

      function activate() {
        if (!canClose || !panel.isConnected) return;
        const closeButtons = [...panel.querySelectorAll(CLOSE)];
        item.dispatchEvent(
          new view.KeyboardEvent("keydown", {
            key: "Escape",
            bubbles: true,
          }),
        );
        for (const button of closeButtons) button.click();
      }

      item.addEventListener("click", activate, listener);
      if (canClose) {
        const previous = items.findLast((entry) => !entry.hasAttribute("data-disabled"));
        item.addEventListener("pointermove", () => item.focus(), listener);
        menu.addEventListener(
          "keydown",
          (keyEvent) => {
            const key = keyEvent.key;
            const selected = doc.activeElement === item;
            if (selected && (key === "Enter" || key === " ")) {
              keyEvent.preventDefault();
              activate();
            } else if (key === "End" || (key === "ArrowDown" && doc.activeElement === previous)) {
              keyEvent.preventDefault();
              item.focus();
            } else if (selected && key === "ArrowUp" && previous) {
              keyEvent.preventDefault();
              previous.focus();
            }
          },
          listener,
        );
      }
      menu.append(item);
    }

    observer.observe(doc.body, { childList: true, subtree: true });
    timer = view.setTimeout(() => reset(), 1000);
    view.queueMicrotask(() => {
      if (!lifetime.signal.aborted) addItem();
    });
  }

  function dispose() {
    reset();
    doc.removeEventListener("contextmenu", onContextMenu, true);
    signal.removeEventListener("abort", dispose);
  }

  doc.addEventListener("contextmenu", onContextMenu, true);
  signal.addEventListener("abort", dispose, { once: true });
  return dispose;
}
