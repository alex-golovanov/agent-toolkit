import { expect, test } from "bun:test";
import { providerName, settingsQuota, sidebarQuota } from "../account-view.js";

test("identifies a provider without returning the account label", () => {
  expect(providerName("Codex private@example.test")).toBe("Codex");
  expect(providerName("Qwen some-account-id")).toBe("Qwen");
  expect(providerName("OpenCode")).toBeNull();
});

test("sidebar selects the weekly window and reports the used percentage", () => {
  function window(label, used, shortReset, fullReset) {
    return {
      title: label + " · " + fullReset,
      firstElementChild: { lastElementChild: { textContent: shortReset } },
      getAttribute: () => label + ": " + used + "% used. " + fullReset,
    };
  }
  const section = {
    querySelectorAll: () => [
      window("Session limit", 4, "1h", "Resets in 1 hour"),
      window("Weekly limit", 90, "13h 24m", "Resets Nov 30 at 11:10 AM"),
    ],
  };
  expect(sidebarQuota(section)).toEqual({
    label: "Weekly limit",
    used: 90,
    countdown: "13h 24m",
    reset: "Resets Nov 30 at 11:10 AM",
  });
});

test("settings reads the native usage window and unavailable accounts have no meter", () => {
  const weekly = {
    firstElementChild: { children: [{ textContent: "Weekly limit" }, { textContent: "4% used" }] },
    querySelector: () => ({ textContent: "Resets Sun 3:20 PM" }),
  };
  expect(settingsQuota({ children: [{}, { firstElementChild: { children: [weekly] } }] })).toEqual({
    label: "Weekly limit",
    used: 4,
    countdown: "Sun 3:20 PM",
    reset: "Resets Sun 3:20 PM",
  });
  expect(settingsQuota({ children: [{}] })).toBeNull();
});
