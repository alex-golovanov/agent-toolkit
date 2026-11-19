import { definePluginApp } from "@get-bb/plugin-sdk/app";
import { mountCloseAllTabsMenu } from "./src/close-all-menu.js";
import { closeAllTabsCommand } from "./src/close-all-tabs.js";
import { mountStyle } from "./src/mount.js";

export default definePluginApp((app) => {
  if (typeof app.commands?.register === "function") {
    app.commands.register(closeAllTabsCommand);
  }

  app.contentScripts.register({
    id: "square-tab-close",
    mount({ signal }) {
      const disposeStyle = mountStyle(document, signal);
      const disposeMenu = mountCloseAllTabsMenu(document, signal);
      return () => {
        disposeMenu();
        disposeStyle();
      };
    },
  });
});
