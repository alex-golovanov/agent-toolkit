import { definePluginApp } from "@get-bb/plugin-sdk/app";
import { mountStyle } from "./src/mount.js";

export default definePluginApp((app) => {
  app.contentScripts.register({
    id: "square-tab-close",
    mount({ signal }) {
      return mountStyle(document, signal);
    },
  });
});
