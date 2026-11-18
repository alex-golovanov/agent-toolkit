import { isAbsolute, join } from "node:path";
import {
  defineRpcContract,
  experimental_PluginRpcRefusal as Refusal,
  type BbPluginApi,
} from "@get-bb/plugin-sdk";
import {
  contract,
  documentPath,
  environmentId,
  projectId,
  statusTag,
  type Snapshot,
} from "./src/contract";
import { InvalidRoadmap, readDocument } from "./src/roadmap";
import { saveChange, type Change, type Revision } from "./src/roadmapStore";

const rpc = defineRpcContract(contract);

export default function plugin(bb: BbPluginApi) {
  const settings = bb.settings.define({
    project: { type: "project", label: "Project" },
    checkout: { type: "string", label: "Local checkout environment ID", default: "" },
    document: { type: "string", label: "Roadmap Markdown path", default: "" },
  });
  let pendingWrite = Promise.resolve();

  async function openCheckout(values: Awaited<ReturnType<typeof settings.get>>) {
    const checkout = {
      projectId: projectId(values.project),
      environmentId: environmentId(values.checkout),
      documentPath: documentPath(values.document),
    };
    const environment = await bb.sdk.environments.get({ environmentId: checkout.environmentId });
    const config = await bb.sdk.system.config();
    if (
      environment.projectId !== checkout.projectId ||
      environment.status !== "ready" ||
      !config.primaryHostId ||
      environment.hostId !== config.primaryHostId ||
      typeof environment.path !== "string" ||
      !isAbsolute(environment.path)
    ) {
      throw new InvalidRoadmap("Choose a ready local checkout belonging to this project.");
    }

    const target = {
      rootPath: environment.path,
      path: join(environment.path, checkout.documentPath),
      hostId: environment.hostId,
    };
    return {
      checkout,
      async read() {
        const file = await bb.sdk.files.read(target);
        if (file.contentEncoding !== "utf8")
          throw new InvalidRoadmap("The roadmap document must be UTF-8 Markdown.");
        return { content: file.content, sha256: file.sha256 };
      },
      async save(content: string, expectedSha256: string) {
        const result = await bb.sdk.files.write({ ...target, content, expectedSha256 });
        return result.outcome;
      },
    };
  }

  async function readStatus(): Promise<Snapshot> {
    const values = await settings.get();
    const selected =
      typeof values.project === "string" && /^proj_[a-z0-9]{1,58}$/.test(values.project)
        ? values.project
        : null;
    if (!selected || !values.checkout || !values.document) {
      return {
        kind: "unavailable",
        projectId: selected,
        message:
          "Set the project, local checkout, and roadmap document in Project Roadmap settings.",
      };
    }
    try {
      const access = await openCheckout(values);
      const file = await access.read();
      return {
        kind: "ready",
        revision: { ...access.checkout, sha256: file.sha256 },
        roadmap: readDocument(file.content).roadmap,
      };
    } catch (error) {
      return {
        kind: "unavailable",
        projectId: selected,
        message:
          error instanceof InvalidRoadmap
            ? error.message
            : "Check the roadmap document in the configured checkout.",
      };
    }
  }

  function write(revision: Revision, change: Change) {
    const next = pendingWrite.then(async () => {
      try {
        const access = await openCheckout(await settings.get());
        const result = await saveChange(
          access,
          access.checkout,
          revision,
          change,
          new Date().toISOString(),
        );
        if (result === "conflict") {
          bb.rpc.experimental_invalidate([statusTag]);
          throw new Refusal({
            code: "conflict",
            message: "The roadmap changed. Review the latest status before saving again.",
          });
        }
        bb.rpc.experimental_invalidate([statusTag]);
        return null;
      } catch (error) {
        if (error instanceof InvalidRoadmap)
          throw new Refusal({ code: "invalid", message: error.message });
        throw error;
      }
    });
    pendingWrite = next.then(
      () => {},
      () => {},
    );
    return next;
  }

  bb.rpc.register(rpc, {
    status: readStatus,
    recordResult: ({ revision, taskId, result }) => write(revision, { taskId, result }),
    advanceMilestone: (revision) => write(revision, { advance: true }),
  });
  settings.onChange(() => bb.rpc.experimental_invalidate([statusTag]));
}
