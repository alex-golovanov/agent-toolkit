import { definePluginApp } from "@get-bb/plugin-sdk/app";
import { toast } from "sonner";

import { emojiCustomization, openEmojiPicker } from "./emoji-picker.jsx";
import promptDocument from "./restart-preview-prompt.md" with { type: "text" };

const prompt = promptDocument.match(/^```text\n([\s\S]*?)\n```$/m)?.[1];
if (!prompt) throw new Error("Restart Preview prompt is missing.");

const label = "Restart Preview";
const icon = "RotateCcw";

export default definePluginApp((app) => {
  const sending = new Set();

  app.composer.customize(emojiCustomization);
  app.composer.experimental_registerCommand({
    id: "insert-emoji",
    title: "Insert emoji",
    run: openEmojiPicker,
  });

  app.slots.experimental_threadAction({
    id: "restart-preview",
    title: label,
    icon,
    group: "preview",
    placement: "header",
    item({ thread, sdk }) {
      if (thread.archivedAt != null) return null;
      const threadId = thread.id;

      return {
        label,
        icon,
        async run() {
          if (sending.has(threadId)) return;
          sending.add(threadId);

          try {
            const result = await sdk.threads.send({
              threadId,
              mode: "queue-if-active",
              input: [{ type: "text", text: prompt, mentions: [] }],
            });
            toast.success(
              result.delivery === "queued"
                ? "Preview restart request queued."
                : "Preview restart request sent.",
            );
          } catch (error) {
            toast.error("Couldn’t send the preview restart request.", {
              description: error instanceof Error ? error.message : undefined,
            });
          } finally {
            sending.delete(threadId);
          }
        },
      };
    },
  });
});
