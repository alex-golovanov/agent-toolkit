import { approvalContract, approvalTag } from "./src/contract.js";
import { parameters, readRequest, requestLines } from "./src/request.js";
import { createApprovalStore, migrations } from "./src/store.js";

const toolName = "request_approval";

function decisionMessage(record) {
  const { id, request, decision } = record;
  const label = decision === "approved" ? "Approved" : "Denied";
  const details = requestLines(request).map(
    ({ text, assets }) => text + (assets?.join(", ") ?? ""),
  );
  return [label + " · " + request.action, "Approval request " + id, ...details].join("\n");
}

export default function approvalRequests(bb) {
  const db = bb.storage.database();
  bb.storage.migrate(db, migrations);
  const store = createApprovalStore(db);
  const refresh = (threadId) => bb.rpc.experimental_invalidate([approvalTag(threadId)]);

  bb.rpc.register(approvalContract, {
    list: store.list,
    async resolve({ threadId, id, decision }, { experimental_caller: caller }) {
      if (caller.kind !== "client") throw new Error("Approval decisions come from the BB user.");
      if (decision === "dismissed") {
        if (!store.dismiss(threadId, id)) return "unchanged";
        refresh(threadId);
        return "closed";
      }

      const record = store.claim(threadId, id, decision);
      if (!record) return "unchanged";
      refresh(threadId);
      try {
        const delivery = await bb.sdk.threads.send({
          threadId,
          mode: "auto",
          input: [{ type: "text", text: decisionMessage(record), mentions: [] }],
        });
        if (delivery.delivery !== "sent" && delivery.delivery !== "queued") {
          throw new Error("BB returned an unconfirmed delivery status.");
        }
        store.finish(threadId, id, "closed");
        return "closed";
      } catch (error) {
        store.finish(threadId, id, "unconfirmed");
        bb.log.warn("Could not confirm delivery of approval " + id + ": " + error.message);
        return "unconfirmed";
      } finally {
        refresh(threadId);
      }
    },
  });
  bb.events.on("thread.deleted", ({ thread }) => store.removeThread(thread.id));

  bb.agents.registerTool({
    name: toolName,
    description: "Open an approval card that stays in the current BB thread until the user acts.",
    instructions:
      "Use request_approval when the user's rules require explicit sign-off and the exact scope has not already been approved. " +
      "For billable work, include the exact service, model, purpose, source assets, submission count, retry policy, and maximum total cost. " +
      "A pending result means the card is open. End the turn and wait for the user's decision in this thread. " +
      "A decision message names the approval request ID and its exact scope. Only the user may answer. Never answer it yourself, simulate approval, or act without an explicit approval for that request. " +
      "Each approval covers only the displayed scope and may be acted on once. The user can dismiss a request without sending a reply.",
    parameters,
    execute(input, { threadId }) {
      let request;
      try {
        request = readRequest(input);
      } catch (error) {
        return { isError: true, content: [{ type: "text", text: error.message }] };
      }

      const requestId = store.open(threadId, request);
      refresh(threadId);
      return JSON.stringify({
        decision: "pending",
        requestId,
        request,
        message: "Finish this turn and wait for the user's decision in this thread.",
      });
    },
  });
  bb.agents.configure(() => ({ tools: [toolName], skills: [] }));
}
