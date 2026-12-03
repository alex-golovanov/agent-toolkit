import {
  definePluginApp,
  experimental_Icon as Icon,
  experimental_useRpcQuery,
  useComposer,
  useRpc,
} from "@get-bb/plugin-sdk/app";
import { useRef, useState } from "react";
import { approvalContract } from "./src/contract.js";
import { requestLines } from "./src/request.js";

const smallButton =
  "inline-flex h-8 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md px-3 text-xs font-medium transition-colors duration-150 hover:duration-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50";

type Approval = {
  id: string;
  request: Parameters<typeof requestLines>[0] & { action: string };
  state: "pending" | "sending" | "unconfirmed";
};

function ApprovalRequest({ threadId, approval }: { threadId: string; approval: Approval }) {
  const rpc = useRpc<typeof approvalContract>();
  const submitting = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const { id, request, state } = approval;
  const titleId = "approval-title-" + id;

  async function decide(decision: "approved" | "denied" | "dismissed") {
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError(false);
    try {
      await rpc.call("resolve", { threadId, id, decision });
    } catch {
      setError(true);
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <section
      aria-labelledby={titleId}
      className="min-w-0 overflow-hidden rounded-lg border border-border bg-surface-recessed text-muted-foreground"
    >
      <header className="flex min-h-9 items-center gap-2 border-b border-border-hairline py-1.5 pl-3 pr-1.5">
        <span
          aria-hidden="true"
          className="size-2 shrink-0 rounded-full bg-attention ring-[3px] ring-surface-attention"
        />
        <h3
          id={titleId}
          className="min-w-0 flex-1 break-words text-[14px] leading-5 font-medium text-foreground"
        >
          {request.paid ? "Paid request · " : "Approval request · "}
          {request.action}
        </h3>
        <button
          type="button"
          title="Dismiss approval request"
          aria-label="Dismiss approval request"
          className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md hover:bg-state-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
          disabled={busy || state === "sending"}
          onClick={() => void decide("dismissed")}
        >
          <Icon name="X" className="size-3.5" aria-hidden="true" />
        </button>
      </header>
      <div className="px-3 pb-3 pt-2.5 text-[14px] leading-5">
        <div className="space-y-0.5 whitespace-pre-wrap break-words">
          {requestLines(request).map(({ text, assets }, index) => (
            <p key={index}>
              {text}
              {assets && <code className="font-mono">{assets.join(", ")}</code>}
            </p>
          ))}
        </div>
        {state === "sending" && (
          <p className="mt-2" role="status">
            Sending decision…
          </p>
        )}
        {state === "unconfirmed" && (
          <p className="mt-2" role="status">
            Decision saved. BB could not confirm delivery.
          </p>
        )}
        {error && (
          <p className="mt-2 text-destructive-text" role="alert">
            BB could not update this request.
          </p>
        )}
        {state === "pending" && (
          <div className="mt-3 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              data-slot="button"
              className={smallButton + " hover:bg-state-hover hover:text-foreground"}
              disabled={busy}
              onClick={() => void decide("denied")}
            >
              Deny
            </button>
            <button
              type="button"
              data-slot="button"
              className={smallButton + " bg-foreground text-background hover:bg-foreground/90"}
              disabled={busy}
              onClick={() => void decide("approved")}
            >
              Approve
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

function ThreadApprovals({ threadId }: { threadId: string }) {
  const { data } = experimental_useRpcQuery({
    contract: approvalContract,
    method: "list",
    input: threadId,
  });
  const approvals = data as Approval[] | undefined;
  if (!approvals?.length) return null;
  return (
    <div className="space-y-2">
      {approvals.map((approval) => (
        <ApprovalRequest key={approval.id} threadId={threadId} approval={approval} />
      ))}
    </div>
  );
}

function ApprovalBanner() {
  const { scope } = useComposer();
  return scope.kind === "thread" ? <ThreadApprovals threadId={scope.threadId} /> : null;
}

export default definePluginApp((app) => {
  app.composer.customize({
    id: "approval-requests",
    scopes: ["thread"],
    banners: [{ id: "requests", chrome: "bare", component: ApprovalBanner }],
  });
});
