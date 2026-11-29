import { paths, viewBox } from "./mark.js";

const headerSelector = "[data-provider-usage-header]";
const settingsSelector = 'section[class~="@container/usage-settings"]';
const allowed = /^(?:all accounts|codex(?:$|\s)|qwen(?:$|\s))/i;
const glyph = encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' +
    viewBox +
    '" fill="#6474ff">' +
    paths.map((path) => '<path d="' + path + '"/>').join("") +
    "</svg>",
);

const styles = `
[data-qwen-usage-filtered] { display: none !important; }
section[data-qwen-usage-row] {
  display: flex;
  align-items: center;
  gap: .45rem;
  min-width: 0;
  position: relative;
}
section[data-qwen-usage-row] > * { margin-block: 0; }
section[data-qwen-usage-row] > :first-child { flex: 1 1 0; min-width: 0; }
section[data-qwen-usage-row="sidebar"]:not(:has([data-qwen-usage-mark]))::before {
  content: "";
  width: .8rem;
  height: .8rem;
  flex: none;
  background: center / contain no-repeat url("data:image/svg+xml,${glyph}");
}
section[data-qwen-usage-row="sidebar"] > p { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
section[data-qwen-usage-row="sidebar"] > button[data-qwen-usage-left] { display: block; position: static; }
section[data-qwen-usage-row="sidebar"] > button[data-qwen-usage-left] > span:first-child {
  display: grid;
  grid-template-columns: max-content minmax(0, auto) max-content max-content;
  gap: .3rem;
  align-items: center;
}
section[data-qwen-usage-row="sidebar"] > button > span:first-child > span:first-child { display: none; }
section[data-qwen-usage-row="sidebar"] > button > span:first-child > span:nth-child(2) { display: none; width: 1.5rem; }
section[data-qwen-usage-row="sidebar"] > button > span:first-child > span:nth-child(3) { grid-column: 3; }
section[data-qwen-usage-row="sidebar"] > button > span:first-child > span:last-child { min-width: 0; }
section[data-qwen-usage-row="sidebar"] > button > span:nth-child(2) {
  position: absolute;
  inset: 100% 0 auto auto;
  z-index: 2;
  padding: .25rem;
  background: var(--sidebar);
}
section[data-qwen-usage-row] [data-qwen-usage-value] { font-size: 0; white-space: nowrap; }
section[data-qwen-usage-row] [data-qwen-usage-value]::after {
  content: attr(data-qwen-usage-value);
  font-size: .6875rem;
  font-variant-numeric: tabular-nums;
}
section[data-qwen-usage-row="settings"] { padding-block: .25rem; }
section[data-qwen-usage-row="settings"] > :first-child > :first-child { align-items: center; }
section[data-qwen-usage-row="settings"] h3 + p { display: inline; margin-inline: .4rem 0; }
section[data-qwen-usage-row="settings"] h3:has(+p) { display: inline; }
section[data-qwen-usage-row="settings"] h3:has(+p) + p { white-space: nowrap; }
section[data-qwen-usage-row="settings"] [data-qwen-usage-window] {
  padding: 0;
  flex: none;
}
section[data-qwen-usage-row="settings"] [data-qwen-usage-window] > div > div {
  display: flex;
  align-items: center;
  gap: .4rem;
  white-space: nowrap;
}
section[data-qwen-usage-row="settings"] [data-qwen-usage-window] > div > div > div:nth-child(2) {
  display: none;
  width: 2rem;
  flex: none;
}
section[data-qwen-usage-row="settings"] [data-qwen-usage-window] :is(div,p) { margin: 0; }
section[data-qwen-usage-row="settings"] [data-qwen-usage-window] > div > div > div:first-child { gap: .4rem; }
section[data-qwen-usage-row="settings"] [data-qwen-usage-window] > div > div > div:first-child > span:first-child { display: none; }
html[data-qwen-usage-layout="bar"] section[data-qwen-usage-row="sidebar"] > button > span:first-child > span:nth-child(2),
html[data-qwen-usage-layout="bar"] section[data-qwen-usage-row="settings"] [data-qwen-usage-window] > div > div > div:nth-child(2) {
  display: block;
}
html[data-qwen-usage-layout="minimal"] section[data-qwen-usage-row="sidebar"] > button > span:first-child > span:last-child,
html[data-qwen-usage-layout="minimal"] section[data-qwen-usage-row="settings"] [data-qwen-usage-window] p {
  display: none;
}
`;

export function mountUsageAppearance(doc, signal, pluginId = "qwen-usage") {
  const win = doc.defaultView;
  const style = doc.createElement("style");
  style.textContent = styles;
  doc.head.append(style);
  let appearance = { layout: "text", showOnlySubscriptions: false };
  let marked = [];
  let scheduled = false;
  let previousView;

  function update() {
    scheduled = false;
    if (signal.aborted) return;
    const headers = doc.querySelectorAll(headerSelector);
    const settings = doc.querySelectorAll(settingsSelector);
    const view = [win.location.pathname, win.location.search, headers.length, settings.length].join(
      "|",
    );
    if (view !== previousView) {
      previousView = view;
      void loadAppearance();
    }
    const next = new Map();
    function mark(element, key, value = "") {
      if (!element) return;
      if (!next.has(element)) next.set(element, new Map());
      next.get(element).set(key, value);
    }
    mark(doc.documentElement, "layout", appearance.layout);
    for (const header of headers) {
      const tabs = Array.from(header.querySelectorAll('[role="tab"]'));
      if (appearance.showOnlySubscriptions) {
        for (const tab of tabs) {
          if (!allowed.test(tab.getAttribute("aria-label") ?? "")) mark(tab, "filtered");
        }
        if (tabs.some((tab) => next.has(tab) && tab.getAttribute("aria-selected") === "true")) {
          tabs.find((tab) => tab.getAttribute("aria-label") === "All accounts")?.click();
        }
      }
      const panel = header.nextElementSibling;
      if (!panel?.matches('[role="tabpanel"]')) continue;
      for (const section of panel.querySelectorAll("section[aria-label]")) {
        const group = section.getAttribute("aria-label") ?? "";
        const singleQwen = panel.getAttribute("aria-label")?.endsWith(" Qwen usage");
        const qwen =
          singleQwen ||
          group.startsWith("Qwen ") ||
          !!section.querySelector("[data-qwen-usage-mark]");
        if (appearance.showOnlySubscriptions && !qwen && !allowed.test(group)) {
          if (panel.getAttribute("aria-label")?.endsWith("usage for all accounts")) {
            mark(section.parentElement, "filtered");
          }
        }
        if (!qwen) continue;
        mark(section, "row", "sidebar");
        const usage = section.querySelector("button[aria-expanded]");
        const used = usage?.getAttribute("aria-label")?.match(/(\d+)% used/)?.[1];
        if (used !== undefined) {
          mark(usage, "left");
          mark(usage.firstElementChild?.children[2], "value", `${100 - Number(used)}% left`);
        }
      }
    }

    for (const root of settings) {
      for (const section of root.querySelectorAll("section[aria-labelledby]")) {
        const heading = doc.getElementById(section.getAttribute("aria-labelledby"));
        const label = heading?.textContent?.trim() ?? "";
        if (appearance.showOnlySubscriptions && !allowed.test(label)) {
          mark(section.parentElement, "filtered");
        }
        if (label !== "Qwen") continue;
        mark(section, "row", "settings");
        const window = section.children[1];
        const value = Array.from(window?.querySelectorAll("span") ?? []).find((span) =>
          /^\d+(?:\.\d+)?% used$/.test(span.textContent?.trim() ?? ""),
        );
        if (!value) continue;
        const used = Number.parseFloat(value.textContent);
        mark(window, "window");
        mark(value, "value", `${Math.round(100 - used)}% left`);
      }
    }

    for (const [node, keys] of marked) {
      for (const [key] of keys) {
        if (!next.get(node)?.has(key)) node.removeAttribute("data-qwen-usage-" + key);
      }
    }
    for (const [node, keys] of next) {
      for (const [key, value] of keys) node.setAttribute("data-qwen-usage-" + key, value);
    }
    marked = Array.from(next);
  }

  function queueUpdate() {
    if (scheduled || signal.aborted) return;
    scheduled = true;
    queueMicrotask(update);
  }

  function navigateTabs(event) {
    if (
      !appearance.showOnlySubscriptions ||
      !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)
    )
      return;
    const tab = event.target.closest?.('[role="tab"]');
    const header = tab?.closest(headerSelector);
    if (!header) return;
    const tabs = Array.from(
      header.querySelectorAll('[role="tab"]:not([data-qwen-usage-filtered])'),
    );
    const index = tabs.indexOf(tab);
    if (index < 0) return;
    event.preventDefault();
    event.stopPropagation();
    const offset = event.key === "ArrowLeft" ? -1 : 1;
    const selected =
      event.key === "Home"
        ? tabs[0]
        : event.key === "End"
          ? tabs.at(-1)
          : tabs[(index + offset + tabs.length) % tabs.length];
    selected.click();
    selected.focus();
  }

  async function loadAppearance() {
    try {
      const response = await win.fetch(
        "/api/v1/plugins/" + encodeURIComponent(pluginId) + "/rpc/getAppearance",
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: "{}",
          signal,
        },
      );
      const { result } = await response.json();
      if (
        typeof result?.showOnlySubscriptions === "boolean" &&
        ["text", "bar", "minimal"].includes(result.layout)
      ) {
        appearance = result;
        queueUpdate();
      }
    } catch {
      // Keep the default layout when the plugin settings are unavailable.
    }
  }

  const observer = new win.MutationObserver(queueUpdate);
  observer.observe(doc.body, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["aria-selected", "aria-label"],
  });
  win.addEventListener("focus", loadAppearance);
  doc.addEventListener("keydown", navigateTabs, true);
  queueUpdate();
  return () => {
    observer.disconnect();
    win.removeEventListener("focus", loadAppearance);
    doc.removeEventListener("keydown", navigateTabs, true);
    for (const [node, keys] of marked) {
      for (const [key] of keys) node.removeAttribute("data-qwen-usage-" + key);
    }
    style.remove();
  };
}
