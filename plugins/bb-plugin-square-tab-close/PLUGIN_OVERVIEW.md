# Square Tab Close

Keep BB panel-tab icons on the left and square close buttons on the right. Desktop buttons use equal
4 px padding around the existing icon. Touch screens get larger square targets.

The active close button stays visible; inactive ones appear on hover or keyboard focus. Reserved
space keeps titles still. BB retains its close handlers, colors, rounded corners, and drag behavior.

Requires BB 0.49.0 or later and Plugin SDK 0.6.132 through 0.6.x. The stylesheet depends on BB's
internal tab markers and may need updates after layout changes. No accounts, external services, or
package dependencies. Disable Tab Close Right before using this replacement. Disabling this plugin
removes its stylesheet.
