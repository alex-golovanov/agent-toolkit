import * as codex from "./codex-mark.js";
import * as qwen from "./mark.js";

const markAssets = { Codex: codex, Qwen: qwen };
const svgNamespace = "http://www.w3.org/2000/svg";

export function providerName(label) {
  return /^(Codex|Qwen)(?:\s|$)/.exec(label ?? "")?.[1] ?? null;
}

function selectWindow(windows) {
  return windows.find(({ label }) => /^(weekly\b|7d\b)/i.test(label)) ?? windows[0] ?? null;
}

function measurement(label, used, countdown, reset) {
  const percent = /(\d+(?:\.\d+)?)% used/i.exec(used)?.[1];
  if (percent === undefined) return null;
  return {
    label,
    used: Math.round(Number(percent)),
    countdown: countdown?.trim() === "—" ? null : countdown?.trim() || null,
    reset: reset?.trim() || null,
  };
}

export function sidebarQuota(section) {
  return selectWindow(
    Array.from(section.querySelectorAll(":scope > button[aria-expanded]")).flatMap((button) => {
      const aria = button.getAttribute("aria-label") ?? "";
      const label = aria.split(":")[0];
      const reset = button.title.split(" · ")[1];
      const countdown = button.firstElementChild?.lastElementChild?.textContent;
      const value = measurement(label, aria, countdown, reset);
      return value ? [value] : [];
    }),
  );
}

export function settingsQuota(section) {
  const windows = section.children[1]?.firstElementChild?.children ?? [];
  return selectWindow(
    Array.from(windows).flatMap((window) => {
      const spans = window.firstElementChild?.children;
      const label = spans?.[0]?.textContent?.trim() ?? "";
      const used = spans?.[1]?.textContent?.trim() ?? "";
      const reset = window.querySelector("p")?.textContent;
      const value = measurement(label, used, reset?.replace(/^Resets\s+/i, ""), reset);
      return value ? [value] : [];
    }),
  );
}

function providerMark(doc, provider) {
  const asset = markAssets[provider];
  const icon = doc.createElementNS(svgNamespace, "svg");
  icon.setAttribute("viewBox", asset.viewBox);
  icon.setAttribute("fill", "currentColor");
  icon.setAttribute("fill-rule", "evenodd");
  icon.setAttribute("aria-hidden", "true");
  icon.classList.add("bb-subscription-mark");
  for (const data of asset.paths) {
    const path = doc.createElementNS(svgNamespace, "path");
    path.setAttribute("d", data);
    icon.append(path);
  }
  return icon;
}

function element(doc, tag, className, value) {
  const node = doc.createElement(tag);
  node.className = className;
  if (value) node.textContent = value;
  return node;
}

function accountView(doc, provider, quota) {
  const view = element(doc, "section", "bb-subscription-account");
  view.setAttribute("aria-label", provider);
  const header = element(doc, "div", "bb-subscription-heading");
  header.append(providerMark(doc, provider), element(doc, "h3", "bb-subscription-name", provider));
  const body = element(doc, "div", "bb-subscription-meter");
  if (quota) {
    const balance = element(doc, "span", "bb-subscription-balance", quota.used + "%");
    balance.title = quota.used + "% of " + quota.label.toLowerCase() + " used";
    header.append(balance);
    const bar = element(doc, "progress", "bb-subscription-progress");
    bar.max = 100;
    bar.value = Math.min(100, quota.used);
    bar.setAttribute("aria-label", provider + " " + quota.label + " used");
    if (quota.reset) bar.title = quota.reset;
    body.append(bar);
    if (quota.countdown) {
      const reset = element(
        doc,
        "span",
        "bb-subscription-reset",
        /^\d+[dhm]\b/.exec(quota.countdown)?.[0] ?? quota.countdown,
      );
      if (quota.reset) {
        reset.title = quota.reset;
        reset.setAttribute("aria-label", quota.reset);
      }
      body.append(reset);
    }
  } else {
    body.append(element(doc, "span", "bb-subscription-unavailable", "Unavailable"));
  }
  view.append(header, body);
  return view;
}

export function subscriptionStrip(doc, accounts) {
  const strip = element(doc, "div", "bb-subscription-strip");
  strip.dataset.bbSubscriptionStrip = "";
  strip.tabIndex = 0;
  strip.setAttribute("role", "region");
  strip.setAttribute("aria-label", "Weekly provider usage");
  for (const { provider, quota } of accounts) strip.append(accountView(doc, provider, quota));
  return strip;
}
