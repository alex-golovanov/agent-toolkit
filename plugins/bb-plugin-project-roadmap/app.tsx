import {
  definePluginApp,
  experimental_usePluginId,
  experimental_useRpcQuery,
  useBbNavigate,
} from "@get-bb/plugin-sdk/app";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { contract, panelPath } from "./src/contract";
import { Dashboard } from "./src/Dashboard";
import { describeRoadmap } from "./src/roadmap";
import { mountAfterProjectHeader } from "./src/sidebarMount";
import "./app.css";

function SidebarBar() {
  const query = experimental_useRpcQuery({ contract, method: "status", input: null });
  const data = query.data;
  const projectId = data?.kind === "ready" ? data.revision.projectId : data?.projectId;
  const pluginId = experimental_usePluginId();
  const navigate = useBbNavigate();
  const [host, setHost] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (!projectId) {
      setHost(null);
      return;
    }
    const { mount, dispose } = mountAfterProjectHeader(document, projectId, pluginId);
    setHost(mount);
    return dispose;
  }, [projectId, pluginId]);

  if (!host || !data) return null;
  const description = data.kind === "ready" && !query.error ? describeRoadmap(data.roadmap) : null;
  const phase = description?.active?.id;
  const caption = [phase, description?.status ?? "Status unavailable"].filter(Boolean).join(" · ");

  return createPortal(
    <button
      className="roadmap-sidebar-bar"
      type="button"
      aria-label={`Open migration dashboard, ${caption}${description ? `, ${description.stages.map(({ stage, state }) => `${stage.title} ${state}`).join(", ")}` : ""}`}
      onClick={() => {
        void query.refetch();
        navigate.toPluginPanel(panelPath);
      }}
    >
      <span className="roadmap-sidebar-labels">
        <span className="roadmap-sidebar-title">
          {data.kind === "ready" ? data.roadmap.title : "Roadmap"}
        </span>
        <span className="roadmap-sidebar-caption">{caption}</span>
      </span>
      <span className="roadmap-sidebar-trailing" aria-hidden="true">
        {description && (
          <span className="roadmap-sidebar-stages">
            {description.stages.map(({ stage, state }) => (
              <span key={stage.id} className="roadmap-sidebar-stage" data-progress={state} />
            ))}
          </span>
        )}
        <span className="roadmap-sidebar-chevron" />
      </span>
    </button>,
    host,
  );
}

export default definePluginApp((app) => {
  app.slots.navPanel({
    id: "roadmap",
    path: panelPath,
    title: "Project Roadmap",
    icon: "ListChecks",
    component: Dashboard,
  });
  app.slots.experimental_appOverlay({ id: "project-sidebar-bar", component: SidebarBar });
});
