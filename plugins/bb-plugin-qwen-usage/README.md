# Qwen Usage

Shows Qwen's weekly Agent usage in BB's Provider Usage view. The collector uses the selected Ego
profile's existing Qwen session. The bearer stays in Ego.

## Provider Usage

Set **Ego profile ID** to the profile that holds the Qwen session. When BB lists multiple unmanaged
machines, set **BB machine ID** to the one running the local BB server and Ego Browser.

**Settings → Provider Usage** retains manual refresh. Refresh opens a temporary Qwen tab so the web
app can renew its token. Background reads use the last successful weekly reading until its reset.

The sidebar panel puts Codex and Qwen in one horizontal strip. Each account shows its provider name
and percentage used above a filled bar and reset time. The view prefers the weekly window when
multiple windows are available. Additional accounts scroll horizontally with the other accounts.

The Codex mark comes from BB's Codex provider. The Qwen mark comes from the
[Qwen Code desktop logo](https://github.com/QwenLM/qwen-code/blob/main/packages/desktop/bootstrap/qwen-code-logo.svg)
under the terms in [LICENSE-QWEN](./LICENSE-QWEN).
