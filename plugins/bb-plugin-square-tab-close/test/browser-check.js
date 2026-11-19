// Run in BB Browser Automation against a temporary HTTP server at repository root.
// This script exercises only the synthetic task fixture, never a personal browser.
const page = await browser.getPage("square-tab-close");
const url = "http://127.0.0.1:8841/plugins/bb-plugin-square-tab-close/test/fixture.html";
await page.setViewport({ width: 1000, height: 360, deviceScaleFactor: 2, hasTouch: false });
await page.goto(url);
await page.waitForFunction(() => window.fixtureReady);
const check = (value, message) => {
  if (!value) throw new Error(message);
};
const measure = () =>
  page.evaluate(() => {
    const box = (element) => {
      const b = element.getBoundingClientRect();
      const s = getComputedStyle(element);
      return {
        x: b.x,
        y: b.y,
        width: b.width,
        height: b.height,
        opacity: s.opacity,
        padding: [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft],
        display: s.display,
      };
    };
    return Object.fromEntries(
      ["active", "inactive", "narrow"].map((id) => {
        const tab = document.getElementById(id);
        return [
          id,
          {
            tab: box(tab),
            button: box(tab.querySelector("[data-tab-pill-close]")),
            icon: box(tab.querySelector("[data-tab-pill-close] [data-icon-root]")),
            leading: box(tab.querySelector("[data-leading]")),
            title: box(tab.querySelector("[data-title]")),
          },
        ];
      }),
    );
  });
const assertGeometry = (measurements, size, padding) => {
  for (const [id, { tab, button, icon, leading, title }] of Object.entries(measurements)) {
    check(button.width === size && button.height === size, `${id}: expected ${size}px square`);
    check(
      button.padding.every((p) => p === `${padding}px`),
      `${id}: padding differs`,
    );
    check(
      Math.abs(button.x + button.width / 2 - icon.x - icon.width / 2) < 0.1,
      `${id}: icon not centered horizontally`,
    );
    check(
      Math.abs(button.y + button.height / 2 - icon.y - icon.height / 2) < 0.1,
      `${id}: icon not centered vertically`,
    );
    check(
      Math.abs(button.y + button.height / 2 - tab.y - tab.height / 2) < 0.1,
      `${id}: button not centered in tab`,
    );
    check(leading.x < title.x && leading.opacity === "1", `${id}: left icon missing`);
    check(title.x + title.width <= button.x, `${id}: title overlaps close button`);
  }
};
const desktop = await measure();
assertGeometry(desktop, 20, 4);
check(desktop.active.button.opacity === "1", "active close button hidden");
check(desktop.inactive.button.opacity === "0", "inactive close button visible before hover");
await page.hover("#inactive");
const hovered = await measure();
assertGeometry(hovered, 20, 4);
check(hovered.inactive.button.opacity === "1", "hover does not reveal close button");
check(
  JSON.stringify(hovered.inactive.title) === JSON.stringify(desktop.inactive.title),
  "title shifts on hover",
);
await page.mouse.move(950, 300);
await page.focus("#inactive [data-tab-pill-close]");
check(
  (await measure()).inactive.button.opacity === "1",
  "keyboard focus does not reveal close button",
);
await page.keyboard.press("Enter");
check(await page.evaluate(() => window.closeCalls === 1), "existing close handler changed");
await page.click("#active [data-tab-pill-close]");
check(await page.evaluate(() => window.closeCalls === 2), "pointer close handler changed");
const unaffected = await page.evaluate(() => ({
  outside: getComputedStyle(document.querySelector("#outside")).height,
  fixedPadding: getComputedStyle(document.querySelector("#fixed")).paddingRight,
}));
check(
  unaffected.outside === "28px" && unaffected.fixedPadding === "0px",
  "unrelated controls changed",
);
await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "dark" }]);
const dark = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "light" }]);
const light = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
check(dark !== light, "fixture theme did not switch live");
assertGeometry(await measure(), 20, 4);
await page.setViewport({
  width: 390,
  height: 600,
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});
await page.goto(url);
await page.waitForFunction(() => window.fixtureReady);
const touch = await measure();
check(
  await page.evaluate(() => matchMedia("(pointer: coarse)").matches),
  "coarse pointer was not emulated",
);
assertGeometry(touch, 36, 8);
check(
  Object.values(touch).every((m) => m.button.opacity === "1" && m.button.display !== "none"),
  "touch controls hidden",
);
await page.evaluate(() => window.fixtureDispose());
check(
  await page.evaluate(() => document.querySelectorAll("[data-square-tab-close]").length === 0),
  "disposal left a stylesheet",
);
console.log(JSON.stringify({ passed: true, desktop, touch, unaffected, light, dark }));
