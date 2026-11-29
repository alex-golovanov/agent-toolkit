# Qwen Usage

Shows Qwen's weekly Agent usage in BB. The collector uses the selected Ego profile's existing Qwen
session. The bearer stays in Ego.

## Subscription usage

Set **Ego profile ID** to the profile that holds the Qwen session. When BB lists multiple unmanaged
machines, set **BB machine ID** to the one running the local BB server and Ego Browser.

The **Subscription usage** sidebar footer action renders the Codex and Qwen strip through BB's
plugin SDK. Its two account lines show the provider name, percentage used, filled bar, and reset
time. Additional accounts scroll within the same horizontal row. The plugin prefers a weekly window
and uses BB's discoverable `provider-usage.v1` contract for Codex usage sources.

**Settings → Plugins → Qwen Usage** has **Refresh usage**. It opens a temporary Qwen tab so the web
app can renew its token. Opening the sidebar panel reads cached Qwen usage. Background reads expire
the last reading at the weekly reset.

The original **Provider usage** action is available from the sidebar's **More** menu when hidden.
Settings → Appearance → Sidebar footer controls both actions.

The Codex mark comes from BB's Codex provider. The Qwen mark comes from the
[Qwen Code desktop logo](https://github.com/QwenLM/qwen-code/blob/main/packages/desktop/bootstrap/qwen-code-logo.svg)
under the terms in [LICENSE-QWEN](./LICENSE-QWEN).
