import { parameters, readDecision, readRequest, rendererId, requestLines } from "./src/request.js";

const toolName = "request_approval";

function escapeMarkdown(text) {
  return text.replace(/[!-\/:-@[-\x60{-~]/g, "\\$&");
}

export default function approvalRequests(bb) {
  bb.agents.registerTool({
    name: toolName,
    description:
      "Show a one-click approval request in the current BB thread and return the user's decision.",
    instructions:
      "Use request_approval when the user's rules require explicit sign-off and the exact scope has not already been approved. " +
      "For billable work, include the exact service, model, purpose, source assets, submission count, retry policy, and maximum total cost. " +
      "Wait for the user's decision. Only the user may respond to the interaction. Never answer it, simulate approval, or act on a pending, denied, cancelled, expired, or invalid decision. " +
      "An approval covers only the request returned with it. Ask again before going beyond that scope.",
    parameters,
    async execute(input, { threadId, signal }) {
      let request;
      try {
        request = readRequest(input);
      } catch (error) {
        return { isError: true, content: [{ type: "text", text: error.message }] };
      }

      const result = await bb.ui.requestInput(
        {
          threadId,
          rendererId,
          title: (request.paid ? "Paid request · " : "Approval request · ") + request.action,
          payload: request,
          presentation: {
            label: { pending: "Waiting for approval", completed: "Approval decision recorded" },
          },
          describeSubmission(value) {
            const decision = readDecision(value);
            const label = {
              approved: "Approved",
              denied: "Denied",
              unresolved: "No decision recorded",
            }[decision];
            const detail = requestLines(request)
              .map(({ text, assets }) => escapeMarkdown(text + (assets?.join(", ") ?? "")))
              .join("\n\n");
            return { title: label + " · " + request.action, detail };
          },
        },
        { signal },
      );

      const decision = result.outcome === "submitted" ? readDecision(result.value) : "unresolved";
      return JSON.stringify({ decision, request });
    },
  });
  bb.agents.configure(() => ({ tools: [toolName], skills: [] }));
}
