import { experimental_Icon as Icon, useComposer, useSdk } from "@get-bb/plugin-sdk/app";
import { useRef, useState } from "react";
import { toast } from "sonner";

const command = "Face Punch";
const sending = new Set();

export function FacePunchButton() {
  const { scope } = useComposer();
  const sdk = useSdk();
  const glove = useRef(null);
  const [isSending, setSending] = useState(false);
  if (scope.kind !== "thread") return null;
  const { threadId } = scope;

  async function sendReview() {
    if (sending.has(threadId)) return;
    sending.add(threadId);
    setSending(true);

    if (!globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      glove.current?.animate?.(
        [
          { color: "var(--foreground)", transform: "scale(1)" },
          { color: "var(--primary)", transform: "scale(1.375)", offset: 0.26 },
          { color: "var(--primary)", transform: "scale(1.375)", offset: 0.48 },
          { color: "var(--foreground)", transform: "scale(1)" },
        ],
        { duration: 420, easing: "ease-in-out" },
      );
    }

    try {
      const result = await sdk.threads.send({
        threadId,
        mode: "steer-if-active",
        input: [{ type: "text", text: command, mentions: [] }],
      });
      toast.success(result.delivery === "queued" ? "Ray review queued." : "Ray review requested.");
    } catch (error) {
      toast.error("Couldn’t request a Ray review.", {
        description: error instanceof Error ? error.message : undefined,
      });
    } finally {
      sending.delete(threadId);
      setSending(false);
    }
  }

  return (
    <button
      type="button"
      title="Widen the review in this chat"
      className="group inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md ps-2.5 pe-3 text-xs font-medium whitespace-nowrap text-foreground transition-colors duration-150 hover:bg-state-hover hover:duration-0 active:bg-state-active focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 max-md:pointer-coarse:h-10"
      disabled={isSending}
      onClick={sendReview}
    >
      <span ref={glove} className="inline-flex shrink-0" aria-hidden="true">
        <Icon
          name="restart-preview/boxing-glove"
          className="size-4 motion-safe:transition-transform motion-safe:group-active:translate-x-0.5 motion-safe:group-active:-translate-y-0.5 motion-safe:group-active:-rotate-6"
        />
      </span>
      {command}
    </button>
  );
}
