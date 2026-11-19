import { definePluginApp, experimental_usePluginId, useBbNavigate } from "@get-bb/plugin-sdk/app";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { additionalPanelPath, panelPath } from "./src/contract";
import { Dashboard } from "./src/Dashboard";
import { describeRoadmap } from "./src/roadmap";
import { mountAfterProjectHeader } from "./src/sidebarMount";
import { useRoadmaps, type RoadmapEntry } from "./src/useRoadmaps";
import "./app.css";

function SidebarBar({ entry: { path, title, query } }: { entry: RoadmapEntry }) {
  const navigate = useBbNavigate();
  const data = query.data;
  const description = data?.kind === "ready" && !query.error ? describeRoadmap(data.roadmap) : null;
  const phase = description?.active?.id;
  const caption = [phase, description?.status ?? "Status unavailable"].filter(Boolean).join(" · ");

  return (
    <button
      className="roadmap-sidebar-bar"
      type="button"
      aria-label={`Open ${title} dashboard, ${caption}${description ? `, ${description.stages.map(({ stage, state }) => `${stage.title} ${state}`).join(", ")}` : ""}`}
      onClick={() => {
        void query.refetch();
        navigate.toPluginPanel(path);
      }}
    >
      <span className="roadmap-sidebar-labels">
        <span className="roadmap-sidebar-title">{title}</span>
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
    </button>
  );
}

function SidebarBars() {
  const entries = useRoadmaps();
  const [primary, additional] = entries;
  const projectId = primary.projectId ?? additional.projectId;
  const pluginId = experimental_usePluginId();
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

  if (!host || !projectId) return null;
  return createPortal(
    entries
      .filter((entry) => entry.projectId === projectId)
      .map((entry) => <SidebarBar key={entry.path} entry={entry} />),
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
  app.slots.navPanel({
    id: additionalPanelPath,
    path: additionalPanelPath,
    title: "Project Roadmap",
    icon: "ListChecks",
    experimental_hideFromNavigation: true,
    component: ({ subPath }) => <Dashboard subPath={subPath} path={additionalPanelPath} />,
  });
  app.slots.experimental_appOverlay({ id: "project-sidebar-bar", component: SidebarBars });
});
