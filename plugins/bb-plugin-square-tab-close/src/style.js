// Right-side placement adapted from Tab Close Right (MIT), copyright 2026 brzvsk.
// See ../LICENSE and the collection's THIRD_PARTY.md for provenance.
export const styles = `
/* BB measures this element to size the native view, which stacks above DOM menus. */
html:has(> head > style[data-square-tab-close="native"]):has(
  [role="menu"][aria-label$=" tab actions"][data-state="open"]
)
  [data-app-browser] > .relative.min-h-0.flex-1:last-child {
  display: none !important;
}

[data-testid="secondary-panel-tab-strip"] [data-tab-pill]:has(> [data-tab-pill-close]) {
  --square-tab-close-size: 20px;
  --square-tab-close-padding: 4px;
  --square-tab-close-icon: 12px;
  padding-right: calc(var(--square-tab-close-size) + 8px) !important;
}
[data-testid="secondary-panel-tab-strip"] [data-tab-pill] > [data-tab-pill-close] {
  box-sizing: border-box !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: var(--square-tab-close-size) !important;
  height: var(--square-tab-close-size) !important;
  min-width: var(--square-tab-close-size) !important;
  min-height: var(--square-tab-close-size) !important;
  max-width: var(--square-tab-close-size) !important;
  max-height: var(--square-tab-close-size) !important;
  padding: var(--square-tab-close-padding) !important;
  left: auto !important;
  right: 4px !important;
  top: 50% !important;
  bottom: auto !important;
  translate: 0 -50% !important;
  transform: none !important;
  opacity: 0 !important;
  pointer-events: none !important;
}
[data-testid="secondary-panel-tab-strip"] [data-tab-pill] > [data-tab-pill-close] [data-icon-root] {
  width: var(--square-tab-close-icon) !important;
  height: var(--square-tab-close-icon) !important;
  flex: none !important;
}
[data-testid="secondary-panel-tab-strip"] [data-tab-pill]:has(> [data-tab-pill-close]) > button[aria-pressed] > span:first-child {
  opacity: 1 !important;
}
[data-testid="secondary-panel-tab-strip"] [data-tab-pill]:has(> button[aria-pressed="true"]) > [data-tab-pill-close],
[data-testid="secondary-panel-tab-strip"] [data-tab-pill]:hover > [data-tab-pill-close],
[data-testid="secondary-panel-tab-strip"] [data-tab-pill]:focus-within > [data-tab-pill-close] {
  opacity: 1 !important;
  pointer-events: auto !important;
}
@media (hover: none) {
  [data-testid="secondary-panel-tab-strip"] [data-tab-pill] > [data-tab-pill-close] {
    opacity: 1 !important;
    pointer-events: auto !important;
  }
}
@media (pointer: coarse) {
  [data-testid="secondary-panel-tab-strip"] [data-tab-pill]:has(> [data-tab-pill-close]) {
    --square-tab-close-size: 36px;
    --square-tab-close-padding: 8px;
    --square-tab-close-icon: 20px;
    min-height: 36px !important;
  }
}
`;
