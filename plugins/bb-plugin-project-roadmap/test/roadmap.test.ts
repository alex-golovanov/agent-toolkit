import { describe, expect, test } from "bun:test";
import { contract } from "../src/contract";
import {
  blockEnd,
  blockStart,
  decodeRoadmap,
  describeRoadmap,
  nextTask,
  readDocument,
} from "../src/roadmap";
import { applyChange, saveChange, type Change } from "../src/roadmapStore";
import { checkout, documentFor, fixture, revision } from "./fixture";

const at = "2026-11-19T10:00:00.000Z";
const pass = {
  taskId: "first",
  result: { outcome: "passed", evidence: "Peer received one result after disconnect." },
} satisfies Change;

describe("roadmap status", () => {
  test("shows the four stage states and keeps the current milestone when recording progress", () => {
    const first = describeRoadmap(fixture);
    expect(first.status).toBe("Verification");
    expect(first.stages.map(({ state }) => state)).toEqual(["Done", "Done", "Current", "Upcoming"]);
    if (!first.active) throw new Error("Fixture requires an active milestone");
    expect(nextTask(first.active)?.id).toBe("first");

    const saved = applyChange(fixture, pass, at);
    expect(saved.current).toBe("3.6");
    const second = describeRoadmap(saved);
    if (!second.active) throw new Error("Saving advanced the milestone");
    expect(nextTask(second.active)?.id).toBe("second");
    expect(second.active.tasks[0].result).toEqual({ ...pass.result, at });
  });

  test("keeps blockers visible and requires an explicit advance after every pass", () => {
    const blocked = applyChange(
      fixture,
      { taskId: "first", result: { outcome: "blocked", evidence: "Device unavailable." } },
      at,
    );
    expect(describeRoadmap(blocked).status).toBe("Blocked");
    expect(() => applyChange(blocked, { advance: true }, at)).toThrow("before advancing");
    const firstVerified = applyChange(blocked, pass, at);
    const ready = applyChange(firstVerified, { ...pass, taskId: "second" }, at);
    expect(describeRoadmap(ready).status).toBe("Ready to advance");
    expect(applyChange(ready, { advance: true }, at).current).toBe("3.7");
  });

  test("preserves an overview and keeps proposals inspectable until approved", () => {
    const draft = structuredClone(fixture);
    draft.overview = {
      title: "Playable now",
      summary: "Fly, fire and retry.",
      sources: [{ label: "Run guide", path: "README.md" }],
    };
    const deciding = draft.stages[2];
    deciding.kind = "decision";
    const proposed = draft.stages[3];
    proposed.kind = "proposal";
    const decision = deciding.milestones[0];
    const candidate = proposed.milestones[0];
    const candidateTask = decision.tasks.pop();
    if (!candidateTask) throw new Error("Fixture needs a task for the proposal.");
    candidate.tasks.push(candidateTask);
    deciding.milestones.splice(1);
    expect(describeRoadmap(draft).stages.map(({ state }) => state)).toEqual([
      "Done",
      "Done",
      "Current",
      "Proposed",
    ]);
    expect(() => decodeRoadmap({ ...draft, current: candidate.id })).toThrow(
      "Approve the proposed stage",
    );
    expect(() => applyChange(draft, { ...pass, taskId: candidateTask.id }, at)).toThrow(
      "before recording results",
    );

    const passed = applyChange(draft, pass, at);
    expect(describeRoadmap(passed).status).toBe("Approval needed");
    expect(() => applyChange(passed, { advance: true }, at)).toThrow("before advancing");
    const latest = readDocument(documentFor(passed));
    expect(readDocument(latest.replace(passed)).roadmap).toEqual(passed);
    expect(latest.roadmap.overview).toEqual(draft.overview);
    expect(latest.roadmap.stages[3].kind).toBe("proposal");

    delete latest.roadmap.stages[3].kind;
    expect(applyChange(latest.roadmap, { advance: true }, at).current).toBe(candidate.id);
  });

  test("rejects duplicate tasks, invalid pointers, and unsafe source and write paths", () => {
    const bad = structuredClone(fixture);
    bad.current = "999";
    expect(() => decodeRoadmap(bad)).toThrow("current milestone is missing");
    bad.current = fixture.current;
    const task = bad.stages[2].milestones[0].tasks[0];
    bad.stages[2].milestones[0].tasks.push(task);
    expect(() => decodeRoadmap(bad)).toThrow("unique ID");
    bad.stages[2].milestones[0].tasks.pop();
    task.sources[0].path = "../outside";
    expect(() => decodeRoadmap(bad)).toThrow("inside the checkout");
    expect(
      contract.recordResult.input["~standard"].validate({
        ...pass,
        revision: { ...revision, documentPath: "../other.md" },
      }),
    ).toHaveProperty("issues");
    expect(
      contract.recordResult.input["~standard"].validate({
        ...pass,
        revision,
        result: { ...pass.result, evidence: "  " },
      }),
    ).toHaveProperty("issues");
  });
});

describe("Markdown preservation and conflicts", () => {
  test("replaces exactly one record and preserves the heading, prose, spacing, and line endings", () => {
    const original = documentFor(fixture, "\r\n");
    const updated = readDocument(original).replace(applyChange(fixture, pass, at));
    expect(updated.split(blockStart)[0]).toBe(original.split(blockStart)[0]);
    expect(updated.split(blockEnd)[1]).toBe(original.split(blockEnd)[1]);
    expect(updated.replaceAll("\r\n", "")).not.toContain("\n");
    expect(() => readDocument(original + original)).toThrow("one roadmap block");
    expect(describeRoadmap(readDocument(updated).roadmap).active?.tasks[0].result?.evidence).toBe(
      pass.result.evidence,
    );
  });

  test("leaves a newer document alone and rejects a stale checkout even with a matching hash", async () => {
    let writes = 0;
    const access = {
      async read() {
        return { content: documentFor(fixture), sha256: "b".repeat(64) };
      },
      async save(): Promise<"written"> {
        writes += 1;
        return "written";
      },
    };
    expect(await saveChange(access, checkout, revision, pass, at)).toBe("conflict");
    expect(
      await saveChange(
        access,
        checkout,
        { ...revision, environmentId: "env_other", sha256: "b".repeat(64) },
        pass,
        at,
      ),
    ).toBe("conflict");
    expect(writes).toBe(0);
  });

  test("passes the original hash to the file writer and propagates a race without retrying", async () => {
    let current = documentFor(fixture);
    const competingEdit = `${current}\nA concurrent note.`;
    let attempts = 0;
    const access = {
      async read() {
        return { content: current, sha256: revision.sha256 };
      },
      async save(proposed: string, expected: string): Promise<"conflict"> {
        attempts += 1;
        expect(expected).toBe(revision.sha256);
        expect(readDocument(proposed).roadmap.updatedAt).toBe(at);
        current = competingEdit;
        return "conflict";
      },
    };
    expect(await saveChange(access, checkout, revision, pass, at)).toBe("conflict");
    expect(attempts).toBe(1);
    expect(current).toBe(competingEdit);
  });
});
