import { providerName, settingsQuota, sidebarQuota, subscriptionStrip } from "./account-view.js";

const sidebarHeader = "[data-provider-usage-header]";
const sidebarBody = sidebarHeader + ' + [role="tabpanel"]';
const settingsView = 'section[class~="@container/usage-settings"]';
const providers = ["Codex", "Qwen"];

const styles = `
${sidebarHeader} { display: none !important; }
${sidebarBody},
[data-bb-subscription-settings] {
  container-type: inline-size;
  min-width: 0;
  padding: 0 !important;
  overflow: hidden;
}
${sidebarBody} > :not([data-bb-subscription-strip]),
[data-bb-subscription-settings] > :not([data-bb-subscription-strip]) { display: none !important; }

.bb-subscription-strip {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(110px, 1fr);
  width: 100%;
  min-width: 0;
  overflow-x: auto;
  scroll-snap-type: x proximity;
  scrollbar-width: none;
}
.bb-subscription-strip::-webkit-scrollbar { display: none; }
.bb-subscription-strip:focus-visible { outline: 1px solid var(--ring); outline-offset: -2px; }
.bb-subscription-account {
  display: grid;
  align-content: center;
  gap: 5px;
  height: 54px;
  padding: 0 12px;
  min-width: 0;
  scroll-snap-align: start;
  white-space: nowrap;
}
.bb-subscription-account + .bb-subscription-account { border-left: 1px solid var(--border); }
.bb-subscription-heading,
.bb-subscription-meter { display: grid; align-items: center; gap: 6px; min-width: 0; }
.bb-subscription-heading { grid-template-columns: 14px minmax(0, 1fr) auto; height: 16px; }
.bb-subscription-meter { grid-template-columns: minmax(0, 1fr) auto; height: 12px; }
.bb-subscription-mark { width: 13px; height: 13px; color: var(--muted-foreground); }
.bb-subscription-name {
  margin: 0;
  color: var(--foreground);
  font-size: 12px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
}
.bb-subscription-balance,
.bb-subscription-reset { min-width: 24px; text-align: right; font-variant-numeric: tabular-nums; }
.bb-subscription-balance { color: var(--foreground); font-size: 12px; line-height: 1; font-weight: 690; }
.bb-subscription-reset,
.bb-subscription-unavailable { color: var(--muted-foreground); font-size: 10px; line-height: 1; }
.bb-subscription-reset { max-width: 42px; overflow: hidden; text-overflow: ellipsis; }
.bb-subscription-progress {
  appearance: none;
  width: 100%;
  min-width: 0;
  height: 4px;
  border: 0;
  border-radius: 8px;
  overflow: hidden;
  background: var(--border);
  color: var(--primary);
}
.bb-subscription-progress::-webkit-progress-bar { background: var(--border); }
.bb-subscription-progress::-webkit-progress-value { background: var(--primary); border-radius: 8px; }
.bb-subscription-progress::-moz-progress-bar { background: var(--primary); border-radius: 8px; }
@container (max-width: 228px) {
  .bb-subscription-strip { grid-auto-columns: minmax(77px, 1fr); }
  .bb-subscription-account { padding-inline: 7px; }
  .bb-subscription-heading,
  .bb-subscription-meter { gap: 4px; }
  .bb-subscription-heading { grid-template-columns: 11px minmax(0, 1fr) auto; }
  .bb-subscription-mark { width: 10px; height: 10px; }
  .bb-subscription-name,
  .bb-subscription-balance { font-size: 11px; }
}
@container (max-width: 185px) {
  .bb-subscription-heading { grid-template-columns: minmax(0, 1fr) auto; }
  .bb-subscription-mark { display: none; }
}
`;

function collectAccounts(sections, name, quota) {
  const accounts = Array.from(sections).flatMap((section) => {
    const provider = name(section);
    return provider ? [{ provider, quota: quota(section) }] : [];
  });
  return providers.flatMap((provider) => {
    const matches = accounts.filter((account) => account.provider === provider);
    return matches.length ? matches : [{ provider, quota: null }];
  });
}

export function mountUsageAppearance(doc, signal) {
  const style = doc.createElement("style");
  style.textContent = styles;
  doc.head.append(style);
  const strips = new Map();
  const selectedTabs = new WeakSet();
  let scheduled = false;

  function render(host, accounts) {
    const key = JSON.stringify(accounts);
    const previous = strips.get(host);
    if (previous?.key === key && previous.strip.parentNode === host) return;
    const strip = subscriptionStrip(doc, accounts);
    const scrollLeft = previous?.strip.scrollLeft ?? 0;
    const focused = doc.activeElement === previous?.strip;
    if (previous?.strip.parentNode === host) previous.strip.replaceWith(strip);
    else host.append(strip);
    strip.scrollLeft = scrollLeft;
    if (focused) strip.focus({ preventScroll: true });
    strips.set(host, { key, strip });
  }

  function update() {
    scheduled = false;
    if (signal.aborted) return;
    const active = new Set();
    for (const panel of doc.querySelectorAll(sidebarBody)) {
      const header = panel.previousElementSibling;
      const all = header.querySelector('[role="tab"][aria-label="All accounts"]');
      if (all?.getAttribute("aria-selected") === "true") selectedTabs.delete(all);
      else if (all && !selectedTabs.has(all)) {
        selectedTabs.add(all);
        all.click();
      }
      const label = panel.getAttribute("aria-label") ?? "";
      const selected = /(?:^|\s)(Codex|Qwen) usage$/.exec(label)?.[1];
      const sections = panel.querySelectorAll("section[aria-label]:not(.bb-subscription-account)");
      active.add(panel);
      render(
        panel,
        collectAccounts(
          sections,
          (section) => selected ?? providerName(section.getAttribute("aria-label")),
          sidebarQuota,
        ),
      );
    }
    for (const root of doc.querySelectorAll(settingsView)) {
      const groups = root.querySelector('div[class~="divide-y"][class~="divide-border"]');
      if (!groups) continue;
      active.add(groups);
      groups.dataset.bbSubscriptionSettings = "";
      render(
        groups,
        collectAccounts(
          groups.querySelectorAll("section[aria-labelledby]"),
          (section) =>
            providerName(
              doc.getElementById(section.getAttribute("aria-labelledby"))?.textContent?.trim(),
            ),
          settingsQuota,
        ),
      );
    }
    for (const [host, view] of strips) {
      if (!active.has(host)) {
        view.strip.remove();
        host.removeAttribute("data-bb-subscription-settings");
        strips.delete(host);
      }
    }
  }

  function queueUpdate() {
    if (scheduled || signal.aborted) return;
    scheduled = true;
    queueMicrotask(update);
  }

  const observer = new doc.defaultView.MutationObserver(queueUpdate);
  observer.observe(doc.body, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["aria-selected", "aria-label"],
  });
  queueUpdate();
  return () => {
    observer.disconnect();
    for (const [host, view] of strips) {
      view.strip.remove();
      host.removeAttribute("data-bb-subscription-settings");
    }
    style.remove();
  };
}
