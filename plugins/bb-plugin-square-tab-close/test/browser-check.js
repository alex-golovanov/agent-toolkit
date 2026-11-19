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

await page.setViewport({ width: 600, height: 360, deviceScaleFactor: 1 });
await page.goto(url);
await page.waitForFunction(() => window.fixtureReady);
await page.evaluate(async () => {
  window.fixtureDispose();
  document.body.innerHTML = `
    <aside data-surface-tone="sidebar">
      <div data-testid="secondary-panel-tab-strip">
        <div data-tab-pill id="report"><button>Report</button><button data-tab-pill-close></button></div>
      </div>
      <div data-app-browser style="display:flex;flex-direction:column;height:250px">
        <div id="browser-toolbar">Location</div>
        <div class="relative min-h-0 flex-1" id="view-bounds" style="flex:1"></div>
      </div>
      <div data-testid="secondary-panel-tab-strip">
        <div data-tab-pill id="terminal"><button>Terminal</button><button data-tab-pill-close></button></div>
      </div>
    </aside>
    <div id="native-view" style="position:fixed;z-index:50;background:#333"></div>
  `;
  const { mountStyle } = await import("../src/mount.js");
  const { mountCloseAllTabsMenu } = await import("../src/close-all-menu.js");
  const controller = new AbortController();
  const webController = new AbortController();
  mountStyle(document, webController.signal);
  mountCloseAllTabsMenu(document, controller.signal);
  const report = document.querySelector("#report");
  const bounds = document.querySelector("#view-bounds");
  const nativeView = document.querySelector("#native-view");
  window.closures = [];
  document.querySelectorAll("[data-tab-pill-close]").forEach((button) => {
    button.addEventListener("click", () => window.closures.push(button.parentElement.id));
  });
  // Simulate the renderer's ResizeObserver and the desktop view stacked above its menu.
  const observer = new ResizeObserver(() => {
    const { x, y, width, height } = bounds.getBoundingClientRect();
    Object.assign(nativeView.style, {
      left: x + "px",
      top: y + "px",
      width: width + "px",
      height: height + "px",
    });
  });
  observer.observe(bounds);
  report.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    const menu = document.createElement("div");
    menu.setAttribute("role", "menu");
    menu.setAttribute("aria-label", "Report tab actions");
    menu.dataset.state = "open";
    menu.style.cssText =
      "position:fixed;top:90px;right:24px;width:200px;z-index:10;background:white";
    menu.innerHTML = '<div role="menuitem" tabindex="0">Close tabs to the right</div>';
    menu.addEventListener("keydown", (event) => {
      if (event.key === "Escape") menu.dataset.state = "closed";
    });
    document.body.append(menu);
    menu.firstElementChild.focus();
  });
  window.enableNative = () => {
    webController.abort();
    window.bbDesktop = { browser: {} };
    mountStyle(document, controller.signal);
  };
  window.disposeMenuFixture = () => controller.abort();
});
const menuItem = '[role="menu"][data-state="open"] [role="menuitem"]:last-child';
await page.click("#report > button:first-child", { button: "right" });
await page.waitForFunction(() =>
  [...document.querySelectorAll('[role="menuitem"]')].some(
    (item) => item.textContent === "Close all tabs",
  ),
);
check(
  await page.evaluate(() => document.querySelector("#view-bounds").offsetHeight > 0),
  "Web BB changed the browser bounds",
);
await page.evaluate(() => window.enableNative());
await page.waitForFunction(() => document.querySelector("#native-view").offsetHeight === 0);
check(
  await page.evaluate(() => document.querySelector("#browser-toolbar").offsetHeight > 0),
  "tab menu hid the browser toolbar",
);
await page.keyboard.press("Escape");
await page.waitForFunction(() => document.querySelector("#native-view").offsetHeight > 0);
await page.click("#report > button:first-child", { button: "right" });
await page.waitForFunction(() => document.querySelector("#native-view").offsetHeight === 0);
await page.click(menuItem);
await page.waitForFunction(() => document.querySelector("#native-view").offsetHeight > 0);
check(
  (await page.evaluate(() => window.closures)).join() === "report,terminal",
  "bulk close missed a pane",
);
await page.click("#report > button:first-child", { button: "right" });
await page.waitForFunction(() => document.querySelector("#native-view").offsetHeight === 0);
await page.evaluate(() => window.disposeMenuFixture());
await page.waitForFunction(() => document.querySelector("#native-view").offsetHeight > 0);
console.log(
  JSON.stringify({ passed: true, desktop, touch, unaffected, light, dark, menu: "passed" }),
);
