import { definePluginApp } from "@get-bb/plugin-sdk/app";
import { useRef } from "react";
import { readRequest, rendererId, requestLines } from "./src/request.js";

// BB's small default and ghost button variants, rendered inside its approval shell.
const smallButton =
  "inline-flex h-8 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md px-3 text-xs font-medium transition-colors duration-150 hover:duration-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50";

function ApprovalRequest({
  interaction,
  submit,
}: {
  interaction: { payload: unknown };
  submit: (value: "approved" | "denied") => Promise<unknown>;
}) {
  const submitting = useRef(false);
  let request: ReturnType<typeof readRequest> | null = null;
  try {
    request = readRequest(interaction.payload);
  } catch {
    // The user can dismiss an unreadable request with Deny.
  }

  async function decide(value: "approved" | "denied") {
    if (submitting.current) return;
    submitting.current = true;
    try {
      await submit(value);
    } catch {
      // BB displays the interaction error in the surrounding shell.
      submitting.current = false;
    }
  }

  return (
    <>
      <div className="space-y-0.5 whitespace-pre-wrap break-words">
        {request ? (
          requestLines(request).map(({ text, assets }, index) => (
            <p key={index}>
              {text}
              {assets && <code className="font-mono">{assets.join(", ")}</code>}
            </p>
          ))
        ) : (
          <p>This approval request could not be displayed.</p>
        )}
      </div>
      <div className="mt-3 flex flex-wrap justify-end gap-2">
        <button
          type="button"
          data-slot="button"
          className={smallButton + " hover:bg-state-hover hover:text-foreground"}
          onClick={() => void decide("denied")}
        >
          Deny
        </button>
        {request && (
          <button
            type="button"
            data-slot="button"
            className={smallButton + " bg-foreground text-background hover:bg-foreground/90"}
            onClick={() => void decide("approved")}
          >
            Approve
          </button>
        )}
      </div>
    </>
  );
}

export default definePluginApp((app) => {
  app.slots.pendingInteraction({ id: rendererId, component: ApprovalRequest });
});
