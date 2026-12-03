import {
  decodeRoadmap,
  InvalidRoadmap,
  object,
  relativePath,
  resultInput,
  text,
  token,
  type Roadmap,
} from "./roadmap";
import type { Revision, RoadmapSelection } from "./roadmapStore";

export const panelPath = "roadmap";
export const additionalPanelPath = "additional-roadmap";
export const crossProjectPanelPath = "cross-project-roadmap";

export function statusTag(selection: RoadmapSelection) {
  return selection ? `roadmap:${selection}` : "roadmap";
}

export type Snapshot =
  | { kind: "unavailable"; projectId: string | null; message: string }
  | { kind: "ready"; revision: Revision; roadmap: Roadmap };

type Schema<T> = {
  "~standard": {
    version: 1;
    vendor: string;
    validate: (value: unknown) => { value: T } | { issues: { message: string }[] };
  };
};

function schema<T>(parse: (value: unknown) => T): Schema<T> {
  return {
    "~standard": {
      version: 1,
      vendor: "project-roadmap",
      validate(value) {
        try {
          return { value: parse(value) };
        } catch (error) {
          return {
            issues: [
              {
                message: error instanceof InvalidRoadmap ? error.message : "Invalid roadmap data.",
              },
            ],
          };
        }
      },
    },
  };
}

export function projectId(value: unknown) {
  return token(value, "a BB project ID", /^proj_[a-z0-9]+$/);
}

export function environmentId(value: unknown) {
  return token(value, "a BB environment ID", /^env_[a-z0-9]+$/);
}

export function documentPath(value: unknown) {
  const path = relativePath(value);
  if (!path.endsWith(".md"))
    throw new InvalidRoadmap("Set a Markdown document inside the checkout.");
  return path;
}

function roadmapSelection(value: unknown): RoadmapSelection {
  if (value === null || value === "additional" || value === "cross-project") return value;
  throw new InvalidRoadmap("Unknown roadmap selection.");
}

function revision(value: unknown): Revision {
  const item = object(value);
  const selection = roadmapSelection(item.roadmap ?? null);
  return {
    projectId: projectId(item.projectId),
    environmentId: environmentId(item.environmentId),
    documentPath: documentPath(item.documentPath),
    sha256: token(item.sha256, "a document revision", /^[a-f0-9]{64}$/),
    ...(selection ? { roadmap: selection } : {}),
  };
}

function snapshot(value: unknown): Snapshot {
  const item = object(value);
  if (item.kind === "ready") {
    return {
      kind: "ready",
      revision: revision(item.revision),
      roadmap: decodeRoadmap(item.roadmap),
    };
  }
  if (item.kind === "unavailable") {
    return {
      kind: "unavailable",
      projectId: item.projectId === null ? null : projectId(item.projectId),
      message: text(item.message, "a status message", 512),
    };
  }
  throw new InvalidRoadmap("Invalid roadmap snapshot.");
}

const empty = schema((value) => {
  if (value !== null) throw new InvalidRoadmap("Expected an empty request.");
  return null;
});

export const contract = {
  status: {
    input: schema(roadmapSelection),
    output: schema(snapshot),
    tags: (selection: RoadmapSelection) => [statusTag(selection)],
  },
  recordResult: {
    input: schema((value) => {
      const item = object(value);
      return {
        revision: revision(item.revision),
        taskId: token(item.taskId, "a task ID"),
        result: resultInput(item.result),
      };
    }),
    output: empty,
  },
  advanceMilestone: {
    input: schema((value) => revision(value)),
    output: empty,
  },
};
