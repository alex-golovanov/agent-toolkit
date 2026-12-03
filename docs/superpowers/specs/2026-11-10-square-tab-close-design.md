# Square tab close buttons

BB's right-panel tabs should keep their site icon on the left and their close button on the right.
The close button must be square, with a centered icon and equal padding on all four sides.

## Scope

- A standalone `bb-plugin-square-tab-close` package in this collection, replacing Tab Close Right.
- Desktop: 12 px close icon, 4 px padding, 20 × 20 px button. This adds 2 px per horizontal side
  relative to BB's 16 px control around its 12 px panel icon.
- Coarse pointers: 20 px icon, 8 px padding, 36 × 36 px button and at least a 36 px tab height.
- Preserve BB's colors, corner radius, focus ring, click handlers, middle-click, and drag behavior.
- Active buttons stay visible; inactive buttons appear on hover/focus. Touch buttons stay visible.
- Reserve the button's space so titles never jump. Tabs without close buttons remain unchanged.

## Implementation

Use one cleanup-safe content script and a stylesheet scoped to the secondary-panel tab strip.
Explicit dimensions, padding, and centering override inherited control sizing. No DOM replacement,
event interception, observers, network requests, accounts, runtime dependencies, or new tools. Adapt
the existing MIT-licensed Tab Close Right styling and retain its notice and provenance. An
additional override layered over the marketplace plugin would introduce two owners for the same
layout; changing BB itself would require maintaining an application build. The standalone plugin
keeps one owner and can be disabled independently.

## Verification and activation

Build with BB's already cached toolchain. Test stylesheet cleanup with Node's built-in test runner.
Use an isolated headless browser fixture to measure dimensions, padding, centering, visibility,
title stability, touch targets, and unaffected controls. Verify light and dark appearance. Record
the distinction between fixture checks and live BB verification.

Prepare the plugin before requesting approval to install it and disable Tab Close Right. Creating
the plugin does not authorize changing the live installation. Keep commits local.
