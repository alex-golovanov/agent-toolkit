export const closeAllTabsCommand = {
  id: "close-all-tabs",
  title: "Close all tabs",
  isAvailable({ experimental_panel }) {
    return experimental_panel?.getTabs?.().tabs.some((tab) => tab.closable) ?? false;
  },
  run({ experimental_panel }) {
    const { tabs } = experimental_panel.getTabs();
    for (const { key, closable } of tabs) {
      if (closable) experimental_panel.closeTab(key);
    }
  },
};
