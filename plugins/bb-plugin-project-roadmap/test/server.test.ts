import { expect, mock, test } from "bun:test";
import { contract, statusTag, type Snapshot } from "../src/contract";
import type { Change, Revision, RoadmapSelection } from "../src/roadmapStore";
import { checkout, documentFor, fixture } from "./fixture";

mock.module("@get-bb/plugin-sdk", () => ({
  defineRpcContract: (contract: unknown) => contract,
  experimental_PluginRpcRefusal: class extends Error {
    readonly code: string;

    constructor({ code, message }: { code: string; message: string }) {
      super(message);
      this.code = code;
    }
  },
}));

const { default: plugin } = await import("../server");

type Handlers = {
  status: (selection: RoadmapSelection) => Promise<Snapshot>;
  recordResult: (
    request: { revision: Revision } & Extract<Change, { taskId: string }>,
  ) => Promise<null>;
  advanceMilestone: (revision: Revision) => Promise<null>;
};

const additional = { environmentId: "env_demos", documentPath: "docs/demos.md" };
const otherProject = {
  projectId: "proj_other",
  environmentId: "env_other",
  documentPath: "docs/other.md",
};
const pass = { outcome: "passed", evidence: "Verified in the fixture checkout." } as const;

function setup() {
  const settings = {
    project: checkout.projectId,
    checkout: checkout.environmentId,
    document: checkout.documentPath,
    additionalCheckout: "",
    additionalDocument: "",
    crossProject: "",
    crossProjectCheckout: "",
    crossProjectDocument: "",
  };
  const migrationPath = `/migration/${checkout.documentPath}`;
  const demosPath = `/demos/${additional.documentPath}`;
  const otherPath = `/other/${otherProject.documentPath}`;
  const migration = documentFor({ ...fixture, title: "Migration" });
  const files = new Map([
    [migrationPath, migration],
    [demosPath, documentFor({ ...fixture, title: "Muse demos" })],
    [otherPath, documentFor({ ...fixture, title: "Other project" })],
  ]);
  const hash = (content: string) => new Bun.CryptoHasher("sha256").update(content).digest("hex");
  const invalidations: string[][] = [];
  let onChange: () => void = () => {};
  const registered: { rpc?: Handlers } = {};

  plugin({
    settings: {
      define: () => ({
        get: async () => ({ ...settings }),
        onChange: (callback: () => void) => (onChange = callback),
      }),
    },
    sdk: {
      environments: {
        get: async ({ environmentId }: { environmentId: string }) => ({
          projectId: environmentId === "env_other" ? "proj_other" : checkout.projectId,
          path:
            environmentId === checkout.environmentId
              ? "/migration"
              : environmentId === otherProject.environmentId
                ? "/other"
                : "/demos",
          hostId: "host_local",
          status: "ready",
        }),
      },
      system: { config: async () => ({ primaryHostId: "host_local" }) },
      files: {
        async read({ path }: { path: string }) {
          const content = files.get(path);
          if (!content) throw new Error(`Unexpected read of ${path}`);
          return { contentEncoding: "utf8", content, sha256: hash(content) };
        },
        async write({
          path,
          content,
          expectedSha256,
        }: {
          path: string;
          content: string;
          expectedSha256: string;
        }) {
          const before = files.get(path);
          if (!before || hash(before) !== expectedSha256) return { outcome: "conflict" };
          files.set(path, content);
          return { outcome: "written" };
        },
      },
    },
    rpc: {
      register: (_contract: unknown, handlers: Handlers) => (registered.rpc = handlers),
      experimental_invalidate: (tags: string[]) => invalidations.push(tags),
    },
  } as unknown as Parameters<typeof plugin>[0]);

  const { rpc } = registered;
  if (!rpc) throw new Error("Roadmap RPC was not registered.");
  return {
    rpc,
    files,
    migration,
    migrationPath,
    invalidations,
    configure(environmentId = additional.environmentId, documentPath = additional.documentPath) {
      settings.additionalCheckout = environmentId;
      settings.additionalDocument = documentPath;
      onChange();
    },
    configureCrossProject({ projectId, environmentId, documentPath } = otherProject) {
      settings.crossProject = projectId;
      settings.crossProjectCheckout = environmentId;
      settings.crossProjectDocument = documentPath;
      onChange();
    },
    async ready(selection: RoadmapSelection) {
      const state = await rpc.status(selection);
      if (state.kind !== "ready") throw new Error(state.message);
      return state;
    },
  };
}

test("reads the legacy roadmap with its original revision and hides unconfigured extra roadmaps", async () => {
  const { rpc, ready } = setup();
  const validate = contract.status.input["~standard"].validate;
  expect(validate(null)).toEqual({ value: null });
  expect(validate("additional")).toEqual({ value: "additional" });
  expect(validate("cross-project")).toEqual({ value: "cross-project" });
  expect(validate("other")).toHaveProperty("issues");
  const primary = await ready(null);
  expect(primary.roadmap.title).toBe("Migration");
  expect(primary.revision).toEqual({ ...checkout, sha256: expect.any(String) });
  expect(await rpc.status("additional")).toMatchObject({ kind: "unavailable", projectId: null });
  expect(await rpc.status("cross-project")).toMatchObject({ kind: "unavailable", projectId: null });
});

test("routes evidence and advances to each configured document with overlapping task IDs", async () => {
  const { configure, files, invalidations, migration, migrationPath, ready, rpc } = setup();
  configure();
  expect(invalidations.pop()).toEqual([
    statusTag(null),
    statusTag("additional"),
    statusTag("cross-project"),
  ]);
  const initial = await ready("additional");
  expect(initial.roadmap.title).toBe("Muse demos");
  expect(initial.revision).toMatchObject({ ...additional, roadmap: "additional" });
  expect(contract.status.output["~standard"].validate(initial)).toEqual({ value: initial });
  await expect(rpc.advanceMilestone(initial.revision)).rejects.toMatchObject({ code: "invalid" });

  for (const taskId of ["first", "second"]) {
    const { revision } = await ready("additional");
    const request = { revision, taskId, result: pass };
    expect(contract.recordResult.input["~standard"].validate(request)).toEqual({ value: request });
    await rpc.recordResult(request);
    expect(invalidations.pop()).toEqual([statusTag("additional")]);
  }
  const passed = await ready("additional");
  expect(passed.roadmap.stages[2].milestones[0].tasks[0].result).toMatchObject(pass);
  expect(contract.advanceMilestone.input["~standard"].validate(passed.revision)).toEqual({
    value: passed.revision,
  });
  await rpc.advanceMilestone(passed.revision);
  expect((await ready("additional")).roadmap.current).toBe("3.7");
  expect((await ready(null)).roadmap.current).toBe("3.6");
  expect(files.get(migrationPath)).toBe(migration);

  const demosRevision = (await ready("additional")).revision;
  for (const taskId of ["first", "second"]) {
    const { revision } = await ready(null);
    await rpc.recordResult({ revision, taskId, result: pass });
    expect(invalidations.pop()).toEqual([statusTag(null)]);
  }
  await rpc.advanceMilestone((await ready(null)).revision);
  expect((await ready(null)).roadmap.current).toBe("3.7");
  expect((await ready("additional")).revision).toEqual(demosRevision);
});

test("keeps Migration available when the second checkout is invalid and rejects stale routes", async () => {
  const { configure, files, migration, migrationPath, ready, rpc } = setup();
  configure();
  const { revision } = await ready("additional");
  await expect(
    rpc.recordResult({
      revision: { ...revision, roadmap: undefined },
      taskId: "first",
      result: pass,
    }),
  ).rejects.toMatchObject({ code: "conflict" });

  configure("env_other");
  expect(await rpc.status("additional")).toMatchObject({
    kind: "unavailable",
    message: "Choose a ready local checkout belonging to this project.",
  });
  files.set("/migration/docs/replacement.md", documentFor({ ...fixture, title: "Muse demos" }));
  configure(checkout.environmentId, "docs/replacement.md");
  expect((await ready("additional")).revision.environmentId).toBe(checkout.environmentId);
  await expect(rpc.advanceMilestone(revision)).rejects.toMatchObject({ code: "conflict" });

  configure(checkout.environmentId, checkout.documentPath);
  expect(await rpc.status("additional")).toMatchObject({
    kind: "unavailable",
    message: "Choose a different checkout or document for the additional roadmap.",
  });
  expect((await ready(null)).roadmap.title).toBe("Migration");
  expect(files.get(migrationPath)).toBe(migration);
});

test("keeps a third roadmap in its own project and isolates evidence and advancement", async () => {
  const { configure, configureCrossProject, invalidations, ready, rpc } = setup();
  configure();
  configureCrossProject({ ...otherProject, environmentId: checkout.environmentId });
  expect(await rpc.status("cross-project")).toMatchObject({
    kind: "unavailable",
    projectId: otherProject.projectId,
    message: "Choose a ready local checkout belonging to this project.",
  });
  configureCrossProject(checkout);
  expect(await rpc.status("cross-project")).toMatchObject({
    kind: "unavailable",
    projectId: null,
  });
  configureCrossProject();

  const migration = await ready(null);
  const demos = await ready("additional");
  const third = await ready("cross-project");
  expect(third.roadmap.title).toBe("Other project");
  expect(third.revision).toMatchObject({ ...otherProject, roadmap: "cross-project" });
  expect(contract.status.output["~standard"].validate(third)).toEqual({ value: third });

  for (const taskId of ["first", "second"]) {
    const { revision } = await ready("cross-project");
    const request = { revision, taskId, result: pass };
    expect(contract.recordResult.input["~standard"].validate(request)).toEqual({ value: request });
    await rpc.recordResult(request);
    expect(invalidations.pop()).toEqual([statusTag("cross-project")]);
  }
  await rpc.advanceMilestone((await ready("cross-project")).revision);
  expect((await ready("cross-project")).roadmap.current).toBe("3.7");
  expect(await ready(null)).toEqual(migration);
  expect(await ready("additional")).toEqual(demos);

  const { revision } = await ready("cross-project");
  configureCrossProject({ ...otherProject, documentPath: "docs/replacement.md" });
  await expect(rpc.recordResult({ revision, taskId: "first", result: pass })).rejects.toMatchObject(
    { code: "conflict" },
  );
});
