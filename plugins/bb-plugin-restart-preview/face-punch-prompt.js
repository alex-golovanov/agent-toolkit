import promptDocument from "./face-punch-prompt.md" with { type: "text" };

export const facePunchPrompt = promptDocument.match(/^```text\n([\s\S]*?)\n```$/m)?.[1];
if (!facePunchPrompt) throw new Error("Face Punch prompt is missing.");
