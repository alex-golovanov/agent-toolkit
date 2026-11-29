import { definePluginApp } from "@get-bb/plugin-sdk/app";
import { paths, viewBox } from "./mark.js";
import { mountUsageAppearance } from "./appearance.js";

function QwenMark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      data-qwen-usage-mark=""
      viewBox={viewBox}
      fill="#6474ff"
    >
      {paths.map((path) => (
        <path key={path} d={path} />
      ))}
    </svg>
  );
}

export default definePluginApp((app) => {
  app.slots.experimental_providerIcon({
    providerKind: "agent",
    providerId: "Qwen",
    icon: QwenMark,
  });
  app.contentScripts.register({
    id: "qwen-usage-appearance",
    mount: ({ signal, pluginId }) => mountUsageAppearance(document, signal, pluginId),
  });
});
