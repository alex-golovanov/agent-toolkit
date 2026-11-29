# Qwen Usage

Shows Qwen's weekly Agent usage and account ID in BB's Provider Usage view. The collector uses the
selected Ego profile's existing Qwen session. The bearer stays in Ego. BB stores the account ID,
quota percentage, and reset time.

## Provider Usage

Set **Ego profile ID** to the profile that holds the Qwen session. When BB lists multiple unmanaged
machines, set **BB machine ID** to the one running the local BB server and Ego Browser.

A manual refresh in **Provider Usage** opens a temporary Qwen tab. Qwen can renew its web token on
page load. Background reads use the last successful weekly reading until its reset. BB shows an
expired state if Qwen ends the session.

**Qwen row** offers `text` (percentage and reset), `bar` (percentage, reset, and a slim usage bar),
and `minimal` (percentage). The **Show only Qwen and Codex in Provider Usage** setting filters the
usage display.

The Qwen mark is adapted from the
[Qwen Code desktop logo](https://github.com/QwenLM/qwen-code/blob/main/packages/desktop/bootstrap/qwen-code-logo.svg),
provided under the terms in [LICENSE-QWEN](./LICENSE-QWEN).
