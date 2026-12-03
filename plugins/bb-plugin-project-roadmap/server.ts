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
import { saveChange, type Change, type Revision, type RoadmapSelection } from "./src/roadmapStore";

const rpc = defineRpcContract(contract);

export default function plugin(bb: BbPluginApi) {
  const settings = bb.settings.define({
    project: { type: "project", label: "Project" },
    checkout: { type: "string", label: "Local checkout environment ID", default: "" },
    document: { type: "string", label: "Roadmap Markdown path", default: "" },
    additionalCheckout: {
      type: "string",
      label: "Additional roadmap environment ID (optional)",
      default: "",
    },
    additionalDocument: {
      type: "string",
      label: "Additional roadmap Markdown path (optional)",
      default: "",
    },
    crossProject: { type: "project", label: "Another roadmap project (optional)" },
    crossProjectCheckout: {
      type: "string",
      label: "Other project's local checkout environment ID",
      default: "",
    },
    crossProjectDocument: {
      type: "string",
      label: "Other project's roadmap Markdown path",
      default: "",
    },
  });
  type Settings = Awaited<ReturnType<typeof settings.get>>;
  let pendingWrite = Promise.resolve();

  function sourceFor(values: Settings, selection: RoadmapSelection) {
    switch (selection) {
      case "additional":
        return {
          project: values.project,
          checkout: values.additionalCheckout,
          document: values.additionalDocument,
        };
      case "cross-project":
        return {
          project: values.crossProject,
          checkout: values.crossProjectCheckout,
          document: values.crossProjectDocument,
        };
      default:
        return values;
    }
  }

  async function openCheckout(values: Settings, selection: RoadmapSelection) {
    const source = sourceFor(values, selection);
    const checkout = {
      projectId: projectId(source.project),
      environmentId: environmentId(source.checkout),
      documentPath: documentPath(source.document),
    };
    if (
      selection === "additional" &&
      values.checkout?.trim() === checkout.environmentId &&
      values.document?.trim() === checkout.documentPath
    ) {
      throw new InvalidRoadmap(
        "Choose a different checkout or document for the additional roadmap.",
      );
    }
    if (selection === "cross-project" && values.project === checkout.projectId) {
      throw new InvalidRoadmap("Choose a different project for the cross-project roadmap.");
    }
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

  async function readStatus(selection: RoadmapSelection): Promise<Snapshot> {
    const values = await settings.get();
    const source = sourceFor(values, selection);
    const selected =
      typeof source.project === "string" && /^proj_[a-z0-9]{1,58}$/.test(source.project)
        ? source.project
        : null;
    if (selection === "cross-project" && (!selected || !source.checkout || !source.document)) {
      return {
        kind: "unavailable",
        projectId: null,
        message:
          "Set the other project, local checkout, and roadmap document in Project Roadmap settings.",
      };
    }
    if (!selected || !source.checkout || !source.document) {
      return {
        kind: "unavailable",
        projectId: selection === "additional" ? null : selected,
        message:
          selection === "additional"
            ? "Set the additional checkout and document in Project Roadmap settings."
            : "Set the project, local checkout, and roadmap document in Project Roadmap settings.",
      };
    }
    try {
      const access = await openCheckout(values, selection);
      const file = await access.read();
      return {
        kind: "ready",
        revision: {
          ...access.checkout,
          sha256: file.sha256,
          ...(selection ? { roadmap: selection } : {}),
        },
        roadmap: readDocument(file.content).roadmap,
      };
    } catch (error) {
      return {
        kind: "unavailable",
        projectId: selection === "cross-project" && selected === values.project ? null : selected,
        message:
          error instanceof InvalidRoadmap
            ? error.message
            : "Check the roadmap document in the configured checkout.",
      };
    }
  }

  function write(revision: Revision, change: Change) {
    const selection = revision.roadmap ?? null;
    const next = pendingWrite.then(async () => {
      try {
        const access = await openCheckout(await settings.get(), selection);
        const result = await saveChange(
          access,
          access.checkout,
          revision,
          change,
          new Date().toISOString(),
        );
        if (result === "conflict") {
          bb.rpc.experimental_invalidate([statusTag(selection)]);
          throw new Refusal({
            code: "conflict",
            message: "The roadmap changed. Review the latest status before saving again.",
          });
        }
        bb.rpc.experimental_invalidate([statusTag(selection)]);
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
  settings.onChange(() =>
    bb.rpc.experimental_invalidate([
      statusTag(null),
      statusTag("additional"),
      statusTag("cross-project"),
    ]),
  );
}
