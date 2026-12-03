export type Source = { label: string; path: string; line?: number; ref?: string };
export type Result = { outcome: "passed" | "blocked"; evidence: string; at: string };
export type Task = {
  id: string;
  title: string;
  acceptance: string;
  environment: string;
  sources: Source[];
  threadId?: string;
  result?: Result;
};
export type Milestone = {
  id: string;
  title: string;
  activity: string;
  summary: string;
  sources: Source[];
  tasks: Task[];
};
export type Stage = {
  id: string;
  title: string;
  kind?: "decision" | "proposal";
  milestones: Milestone[];
};
export type Roadmap = {
  schemaVersion: 1;
  title: string;
  current: string | null;
  updatedAt: string;
  overview?: { title: string; summary: string; sources: Source[] };
  stages: Stage[];
};

export const blockStart = "<!-- bb-project-roadmap:start -->";
export const blockEnd = "<!-- bb-project-roadmap:end -->";
const blockPattern =
  /^<!-- bb-project-roadmap:start -->(\r?\n)```json\1([\s\S]*?)\1```\1<!-- bb-project-roadmap:end -->(?=\r?$)/gm;

export class InvalidRoadmap extends Error {}

export function object(value: unknown): Record<string, unknown> {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw new InvalidRoadmap("Expected a record.");
  }
  return Object.fromEntries(Object.entries(value));
}

export function text(value: unknown, label: string, limit: number) {
  if (typeof value !== "string" || !value.trim() || value.length > limit) {
    throw new InvalidRoadmap(`Enter ${label} in ${limit} characters or fewer.`);
  }
  return value.trim();
}

export function token(value: unknown, label: string, pattern = /^[\w.-]{1,64}$/) {
  const parsed = text(value, label, 64);
  if (!pattern.test(parsed)) throw new InvalidRoadmap(`Invalid ${label}.`);
  return parsed;
}

export function relativePath(value: unknown) {
  const path = text(value, "a workspace path", 256);
  if (
    /[\\\x00-\x1f]/.test(path) ||
    path.split("/").some((part) => !part || part === "." || part === "..")
  ) {
    throw new InvalidRoadmap("Use a path inside the checkout.");
  }
  return path;
}

function list<T>(value: unknown, read: (item: unknown) => T, min: number, max: number) {
  if (!Array.isArray(value) || value.length < min || value.length > max) {
    throw new InvalidRoadmap("The roadmap has an invalid number of entries.");
  }
  return value.map(read);
}

function date(value: unknown) {
  const result = text(value, "a date", 32);
  if (
    !/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}\.\d{3}Z)?$/.test(result) ||
    Number.isNaN(Date.parse(result))
  ) {
    throw new InvalidRoadmap("Use an ISO date or UTC timestamp.");
  }
  return result;
}

function readSource(value: unknown): Source {
  const { label, path, ref, line } = object(value);
  if (line !== undefined && (typeof line !== "number" || !Number.isInteger(line) || line < 1)) {
    throw new InvalidRoadmap("Use a positive line number.");
  }
  return {
    label: text(label, "a source label", 128),
    path: relativePath(path),
    ...(ref === undefined ? {} : { ref: token(ref, "a Git revision", /^(HEAD|[0-9a-f]{4,40})$/) }),
    ...(line === undefined ? {} : { line }),
  };
}

export function resultInput(value: unknown): Pick<Result, "outcome" | "evidence"> {
  const { outcome, evidence } = object(value);
  if (outcome !== "passed" && outcome !== "blocked")
    throw new InvalidRoadmap("Choose Passed or Blocked.");
  return { outcome, evidence: text(evidence, "an evidence link or note", 2000) };
}

function readTask(value: unknown): Task {
  const item = object(value);
  return {
    id: token(item.id, "a task ID"),
    title: text(item.title, "a task title", 128),
    acceptance: text(item.acceptance, "acceptance criteria", 1500),
    environment: text(item.environment, "a verification environment", 128),
    sources: list(item.sources ?? [], readSource, 0, 8),
    ...(item.threadId === undefined
      ? {}
      : { threadId: token(item.threadId, "a thread ID", /^thr_[a-z0-9]+$/) }),
    ...(item.result === undefined
      ? {}
      : { result: { ...resultInput(item.result), at: date(object(item.result).at) } }),
  };
}

function readMilestone(value: unknown): Milestone {
  const item = object(value);
  return {
    id: token(item.id, "a milestone ID"),
    title: text(item.title, "a milestone title", 96),
    activity: text(item.activity, "an activity label", 32),
    summary: text(item.summary, "a milestone summary", 1000),
    sources: list(item.sources ?? [], readSource, 0, 8),
    tasks: list(item.tasks ?? [], readTask, 0, 20),
  };
}

function readStage(value: unknown): Stage {
  const item = object(value);
  const kind = item.kind;
  if (kind !== undefined && kind !== "decision" && kind !== "proposal") {
    throw new InvalidRoadmap("Use a decision or proposal stage kind.");
  }
  return {
    id: token(item.id, "a stage ID"),
    title: text(item.title, "a stage title", 64),
    ...(kind ? { kind } : {}),
    milestones: list(item.milestones, readMilestone, 1, 12),
  };
}

export function milestones(roadmap: Roadmap) {
  return roadmap.stages.flatMap((stage) => stage.milestones);
}

export function isProposed(roadmap: Roadmap, milestoneId: string) {
  return roadmap.stages.some(
    (stage) => stage.kind === "proposal" && stage.milestones.some(({ id }) => id === milestoneId),
  );
}

function readOverview(value: unknown): NonNullable<Roadmap["overview"]> {
  const item = object(value);
  return {
    title: text(item.title, "an overview title", 64),
    summary: text(item.summary, "an overview summary", 1000),
    sources: list(item.sources ?? [], readSource, 0, 8),
  };
}

export function decodeRoadmap(value: unknown): Roadmap {
  const item = object(value);
  if (item.schemaVersion !== 1) throw new InvalidRoadmap("Unsupported roadmap version.");
  const roadmap: Roadmap = {
    schemaVersion: 1,
    title: text(item.title, "a roadmap title", 64),
    current: item.current === null ? null : token(item.current, "a current milestone"),
    updatedAt: date(item.updatedAt),
    ...(item.overview === undefined ? {} : { overview: readOverview(item.overview) }),
    stages: list(item.stages, readStage, 1, 8),
  };
  const ordered = milestones(roadmap);
  for (const items of [roadmap.stages, ordered, ordered.flatMap((item) => item.tasks)]) {
    if (new Set(items.map((item) => item.id)).size !== items.length) {
      throw new InvalidRoadmap(
        "Each stage, milestone, and task needs a unique ID within its type.",
      );
    }
  }
  if (roadmap.current !== null && !ordered.some((item) => item.id === roadmap.current)) {
    throw new InvalidRoadmap("The current milestone is missing from the roadmap.");
  }
  if (roadmap.current !== null && isProposed(roadmap, roadmap.current)) {
    throw new InvalidRoadmap("Approve the proposed stage before making its milestone current.");
  }
  return roadmap;
}

export function readDocument(document: string) {
  const [block, duplicate] = document.matchAll(blockPattern);
  if (!block || duplicate || block.index === undefined) {
    throw new InvalidRoadmap("The document needs one roadmap block.");
  }
  const [original, newline, json] = block;
  const start = block.index;
  if (json.length > 100_000) throw new InvalidRoadmap("The roadmap block is too large.");
  const raw: unknown = JSON.parse(json);
  const roadmap = decodeRoadmap(raw);
  return {
    roadmap,
    replace(next: Roadmap) {
      const content = JSON.stringify(decodeRoadmap(next), null, 2).replaceAll("\n", newline);
      if (content.length > 100_000) throw new InvalidRoadmap("The roadmap block is too large.");
      const updated = [blockStart, "```json", content, "```", blockEnd].join(newline);
      return document.slice(0, start) + updated + document.slice(start + original.length);
    },
  };
}

export function nextTask(milestone: Milestone) {
  return milestone.tasks.find((task) => task.result?.outcome !== "passed");
}

export function canAdvance(milestone: Milestone) {
  return milestone.tasks.length > 0 && nextTask(milestone) === undefined;
}

export function describeRoadmap(roadmap: Roadmap) {
  const activeStage = roadmap.stages.findIndex((stage) =>
    stage.milestones.some((item) => item.id === roadmap.current),
  );
  const ordered = milestones(roadmap);
  const activeIndex = ordered.findIndex((item) => item.id === roadmap.current);
  const active = ordered[activeIndex];
  const next = active && nextTask(active);
  const following = ordered[activeIndex + 1];
  const advancementStatus =
    following && isProposed(roadmap, following.id) ? "Approval needed" : "Ready to advance";
  const status = active
    ? next?.result?.outcome === "blocked"
      ? "Blocked"
      : canAdvance(active)
        ? advancementStatus
        : active.activity
    : "Complete";
  return {
    active,
    status,
    stages: roadmap.stages.map((stage, index) => {
      if (stage.kind === "proposal") return { stage, state: "Proposed" as const };
      const state =
        index === activeStage
          ? "Current"
          : index < activeStage || activeStage === -1
            ? "Done"
            : "Upcoming";
      return { stage, state };
    }),
  };
}
