import { blockEnd, blockStart, type Roadmap, type Task } from "../src/roadmap";
import type { Checkout, Revision } from "../src/roadmapStore";

const tasks = [
  {
    id: "first",
    title: "Verify on two devices",
    acceptance: "Leave the first device and verify the same output on the second.",
    environment: "Two devices",
    sources: [{ label: "Acceptance notes", path: "notes.md", ref: "12345678" }],
  },
  {
    id: "second",
    title: "Rehearse recovery",
    acceptance: "Restore a snapshot and verify delivery.",
    environment: "Mock environment",
    sources: [],
    threadId: "thr_recovery",
  },
] satisfies Task[];

export const fixture: Roadmap = {
  schemaVersion: 1,
  title: "Migration",
  current: "3.6",
  updatedAt: "2026-11-18",
  stages: [
    {
      id: "1",
      title: "Durable jobs",
      milestones: [
        {
          id: "1",
          title: "Jobs",
          activity: "Implementation",
          summary: "Run jobs durably.",
          sources: [],
          tasks: [],
        },
      ],
    },
    {
      id: "2",
      title: "Accounts",
      milestones: [
        {
          id: "2",
          title: "Private accounts",
          activity: "Implementation",
          summary: "Invite people.",
          sources: [],
          tasks: [],
        },
      ],
    },
    {
      id: "3",
      title: "Cross-device",
      milestones: [
        {
          id: "3.6",
          title: "Server-driven jobs",
          activity: "Verification",
          summary: "Local mock checks passed.",
          sources: [],
          tasks,
        },
        {
          id: "3.7",
          title: "Offline cold start",
          activity: "Planning",
          summary: "Start offline.",
          sources: [],
          tasks: [],
        },
      ],
    },
    {
      id: "4",
      title: "Admin",
      milestones: [
        {
          id: "4",
          title: "Usage",
          activity: "Planning",
          summary: "View usage.",
          sources: [],
          tasks: [],
        },
      ],
    },
  ],
};

export const checkout: Checkout = {
  projectId: "proj_sample",
  environmentId: "env_sample",
  documentPath: "roadmap.md",
};
export const revision: Revision = { ...checkout, sha256: "a".repeat(64) };

export function documentFor(roadmap: Roadmap, newline = "\n") {
  return [
    "# Existing epic",
    "",
    "  Preserve this exact spacing.  ",
    "",
    blockStart,
    "```json",
    JSON.stringify(roadmap),
    "```",
    blockEnd,
    "",
    "## Historical decisions",
    "",
  ].join(newline);
}
