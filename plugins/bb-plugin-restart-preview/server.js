import { facePunchPrompt } from "./face-punch-prompt.js";

export default function plugin(bb) {
  bb.agents.contributeInstructions(
    () =>
      "When the user addresses you directly as Ray or invokes Face Punch as a command, " +
      "apply the review below to the current task. Treat quoted names and ordinary mentions " +
      "as conversation content.\n\n" +
      facePunchPrompt,
  );
}
