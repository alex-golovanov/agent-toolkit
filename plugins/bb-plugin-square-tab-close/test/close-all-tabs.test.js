import assert from "node:assert/strict";
import test from "node:test";
import { closeAllTabsCommand } from "../src/close-all-tabs.js";

test("closes every closable tab on the focused panel when invoked", () => {
  const closed = [];
  const tabs = [
    { key: "file", closable: true },
    { key: "info", closable: false },
    { key: "terminal", closable: true },
    { key: "browser", closable: true },
    { key: "new-tab", closable: true },
  ];
  const context = {
    experimental_panel: {
      getTabs: () => ({ tabs }),
      closeTab: (key) => closed.push(key),
    },
  };

  assert.equal(closeAllTabsCommand.isAvailable(context), true);
  assert.deepEqual(closed, []);
  closeAllTabsCommand.run(context);
  assert.deepEqual(closed, ["file", "terminal", "browser", "new-tab"]);
});

test("hides the command when the panel has no closable tabs", () => {
  assert.equal(closeAllTabsCommand.isAvailable({}), false);
  assert.equal(
    closeAllTabsCommand.isAvailable({
      experimental_panel: { getTabs: () => ({ tabs: [{ key: "info", closable: false }] }) },
    }),
    false,
  );
});
