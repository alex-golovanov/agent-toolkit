# Square Tab Close

BB panel tabs keep their site icon on the left and a square close button on the right. Desktop
controls are 20 × 20 px: a 12 px icon with 4 px padding on every side. Touch controls use a 36 × 36
px target with a 20 px icon and 8 px padding.

- The active tab's close button stays visible. Inactive buttons appear on hover or keyboard focus.
- Touch close buttons stay visible without hover. Space is reserved so labels do not jump.
- Colors, rounded corners, focus rings, tab data, close handlers, and dragging remain owned by BB.
- Tabs without close buttons and controls outside the right-panel tab strip are unaffected.
- Right-click a panel tab and choose **Close all tabs** to close all closable tabs across its split
  panes. The same action is available in the command palette on supported BB versions.
- While a tab menu is open in desktop BB, the native page area is hidden so the whole menu is
  clickable. The page area returns when the menu closes.

## Compatibility

Requires BB 0.49.0 or later and Plugin SDK 0.6.132 through 0.6.x. The stylesheet depends on BB's
internal tab markers and may need an update if the layout changes. No accounts, network calls, paid
models, package dependencies, or server services. The frontend uses BB's supplied SDK runtime.

This replaces **Tab Close Right**. Enable only one of the two plugins so each layout has one owner.

## Build and install

From the collection root, using existing BB tooling:

```sh
bb plugin build plugins/bb-plugin-square-tab-close
```

The following commands change the live BB installation and require explicit approval:

```sh
bb plugin install ./plugins/bb-plugin-square-tab-close --yes
bb plugin disable tab-close-right
```

If installation fails, leave Tab Close Right enabled. Local path installations load from this
directory, so keep the source here. Disabling Square Tab Close removes its stylesheet:

```sh
bb plugin disable square-tab-close
bb plugin enable tab-close-right
```

No tabs or user settings need migration. These commands do not publish the plugin.

## Verification

```sh
node --test plugins/bb-plugin-square-tab-close/test/*.test.js
```

Repository checks also copy the plugin to a temporary directory and run those tests there. The
isolated browser fixture and check script live under `test/`; serve the collection root on loopback
port 8841 and run `test/browser-check.js` in a fresh BB Browser Automation headless session. They
measure desktop/touch geometry, padding, centering, persistent icons, label stability, focus, click
handling, scope isolation, cleanup, and live light/dark switching. They use synthetic tab DOM with
conflicting inherited sizes and visibility; they do not verify the live BB application.

See [verification notes](docs/verification.md) for recorded results and limits.

## Provenance

Adapted from
[Tab Close Right](https://github.com/brzvsk/bb-plugins/tree/main/plugins/tab-close-right), MIT
licensed by brzvsk. The [license](LICENSE) retains the upstream notice. This version adds explicit
square geometry, icon centering, cleanup on abort, a scoped tab marker, and regression checks.
Source revision is recorded in the collection's [provenance](../../THIRD_PARTY.md).
