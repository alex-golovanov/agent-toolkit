import {
  InvalidRoadmap,
  canAdvance,
  milestones,
  readDocument,
  type Result,
  type Roadmap,
} from "./roadmap";

export type Checkout = { projectId: string; environmentId: string; documentPath: string };
export type RoadmapSelection = "additional" | "cross-project" | null;
export type Revision = Checkout & { sha256: string; roadmap?: NonNullable<RoadmapSelection> };
export type Change =
  | { taskId: string; result: Pick<Result, "outcome" | "evidence"> }
  | { advance: true };

export function applyChange(roadmap: Roadmap, change: Change, at: string): Roadmap {
  if ("advance" in change) {
    const ordered = milestones(roadmap);
    const index = ordered.findIndex((item) => item.id === roadmap.current);
    const current = ordered[index];
    if (!current || !canAdvance(current)) {
      throw new InvalidRoadmap(
        "Record a pass for every task in the current milestone before advancing.",
      );
    }
    return { ...roadmap, current: ordered[index + 1]?.id ?? null, updatedAt: at };
  }

  if (!milestones(roadmap).some((item) => item.tasks.some((task) => task.id === change.taskId))) {
    throw new InvalidRoadmap("That task is missing from the roadmap.");
  }

  return {
    ...roadmap,
    updatedAt: at,
    stages: roadmap.stages.map((stage) => ({
      ...stage,
      milestones: stage.milestones.map((item) => ({
        ...item,
        tasks: item.tasks.map((task) =>
          task.id === change.taskId ? { ...task, result: { ...change.result, at } } : task,
        ),
      })),
    })),
  };
}

type DocumentAccess = {
  read: () => Promise<{ content: string; sha256: string }>;
  save: (content: string, expectedSha256: string) => Promise<"conflict" | "written">;
};

export async function saveChange(
  access: DocumentAccess,
  checkout: Checkout,
  revision: Revision,
  change: Change,
  at: string,
) {
  if (
    checkout.projectId !== revision.projectId ||
    checkout.environmentId !== revision.environmentId ||
    checkout.documentPath !== revision.documentPath
  ) {
    return "conflict";
  }
  const file = await access.read();
  if (file.sha256 !== revision.sha256) return "conflict";
  const document = readDocument(file.content);
  const next = applyChange(document.roadmap, change, at);
  return access.save(document.replace(next), file.sha256);
}
