export function mountAfterProjectHeader(document: Document, projectId: string, pluginId: string) {
  const selector = `[data-sidebar="content"] [data-sidebar-project-id="${CSS.escape(projectId)}"] > [data-sidebar-sticky-group] > [data-sidebar-sticky-tier="label"]`;
  const mount = document.createElement("div");
  mount.className = "roadmap-sidebar-mount";
  mount.dataset.bbPlugin = pluginId;
  mount.dataset.bbPluginRoot = "";
  let header: Element | null = null;

  function place() {
    header = document.querySelector(selector);
    if (header && mount.previousElementSibling !== header) header.after(mount);
    if (!header) mount.remove();
  }

  let frame: number | undefined;
  const observer = new MutationObserver(() => {
    if (header?.isConnected && mount.previousElementSibling === header) return;
    if (frame !== undefined) return;
    frame = requestAnimationFrame(() => {
      frame = undefined;
      place();
    });
  });

  place();
  observer.observe(document.body, { childList: true, subtree: true });
  return {
    mount,
    dispose() {
      observer.disconnect();
      if (frame !== undefined) cancelAnimationFrame(frame);
      mount.remove();
    },
  };
}
