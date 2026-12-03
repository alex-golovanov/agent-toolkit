import { experimental_useRpcQuery } from "@get-bb/plugin-sdk/app";
import {
  additionalPanelPath,
  contract,
  crossProjectPanelPath,
  panelPath,
  type Snapshot,
} from "./contract";

function roadmapProject(data?: Snapshot) {
  return data?.kind === "ready" ? data.revision.projectId : (data?.projectId ?? null);
}

export function useRoadmaps() {
  const primary = experimental_useRpcQuery({ contract, method: "status", input: null });
  const additional = experimental_useRpcQuery({ contract, method: "status", input: "additional" });
  const crossProject = experimental_useRpcQuery({
    contract,
    method: "status",
    input: "cross-project",
  });
  return [
    {
      path: panelPath,
      title: primary.data?.kind === "ready" ? primary.data.roadmap.title : "Roadmap",
      projectId: roadmapProject(primary.data),
      query: primary,
    },
    {
      path: additionalPanelPath,
      title:
        additional.data?.kind === "ready" ? additional.data.roadmap.title : "Additional roadmap",
      projectId: roadmapProject(additional.data),
      query: additional,
    },
    {
      path: crossProjectPanelPath,
      title:
        crossProject.data?.kind === "ready"
          ? crossProject.data.roadmap.title
          : "Other project roadmap",
      projectId: roadmapProject(crossProject.data),
      query: crossProject,
    },
  ] as const;
}

export type RoadmapEntry = ReturnType<typeof useRoadmaps>[number];
