import { experimental_useRpcQuery } from "@get-bb/plugin-sdk/app";
import { additionalPanelPath, contract, panelPath, type Snapshot } from "./contract";

function roadmapProject(data?: Snapshot) {
  return data?.kind === "ready" ? data.revision.projectId : (data?.projectId ?? null);
}

export function useRoadmaps() {
  const primary = experimental_useRpcQuery({ contract, method: "status", input: null });
  const additional = experimental_useRpcQuery({ contract, method: "status", input: "additional" });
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
  ] as const;
}

export type RoadmapEntry = ReturnType<typeof useRoadmaps>[number];
