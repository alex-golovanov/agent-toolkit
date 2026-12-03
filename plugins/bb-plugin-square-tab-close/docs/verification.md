# Verification

Target: BB 0.49.0, Plugin SDK 0.6.132, November 10, 2026.

## Scope

The regression fixture uses synthetic tabs with BB's `data-tab-pill`, `data-tab-pill-close`,
`aria-pressed`, and `secondary-panel-tab-strip` markers. Its baseline intentionally imposes a 16 ×
28 px button and hides icons on hover, so dimensions and persistent icons must be corrected by the
plugin. Touch baseline buttons are hidden; the plugin must reveal them.

The fixture is a layout regression check, not a complete BB renderer. Real application tab dragging,
middle-click, and integration with other plugins remain to be checked after approved installation.
The plugin does not replace event handlers or tab elements.

## Recorded checks

- `bb plugin build`: passed with the existing cached toolchain. Both artifact manifests identify
  `square-tab-close` 0.1.0, BB 0.49.0, and SDK 0.6.132. No packages installed.
- Node lifecycle tests: 3 passed, including abort, idempotent cleanup, unrelated style preservation,
  and fresh mounts after disposal. The repository suite also runs them from a relocated copy.
- Isolated headless browser check: passed at desktop 1000 × 360 and touch 390 × 600, both at 2× DPR.
  Measured desktop controls at 20 × 20 px with 4 px padding and 12 × 12 px centered icons. Measured
  touch controls at 36 × 36 px with 8 px padding and 20 × 20 px centered icons.
- Active visibility, inactive hover/focus visibility, persistent left icons, unchanged title boxes
  during hover, long-title separation, pointer/keyboard click handlers, unrelated controls, and
  stylesheet removal: passed.
- Live light/dark switching changed the fixture background from `rgb(250, 250, 250)` to
  `rgb(25, 25, 25)` without changing square geometry. Desktop screenshots inspected headlessly.
- `make test-stdlib`: 61 tests passed. `make validate`: passed.
- `bun run format`, `bun run format:check`, and `bun run lint:markdown`: passed.
- `make format` and `make check`: stopped because Ruff is not installed in the selected Python
  environment. No tool installation was attempted. The full quality gate has not passed.

The live BB installation has not been changed as part of development. The installed marketplace
plugin remains active until explicit approval to install this replacement and disable the old one.
