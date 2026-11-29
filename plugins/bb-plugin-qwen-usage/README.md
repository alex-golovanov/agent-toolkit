# Qwen Usage

Shows Qwen's weekly Agent usage in BB's Provider Usage view. It uses the web sign-in for the Qwen
subscription. The bearer stays in the browser and the collector returns only the balance and reset
time.

## Setup

Create a dedicated Ego profile for Qwen Usage and sign in at
[Qwen Usage](https://chat.qwen.ai/settings/usage-billing). Set the plugin's **Dedicated Ego profile
ID** to that profile's ID. Ego must be available on the local BB server host. The collector uses the
existing Ego CLI in `~/.local/bin`. When BB lists more than one unmanaged machine, set **BB machine
ID** to the machine that runs the local BB server and Ego Browser. Qwen appears under that machine.

Open BB's **Provider Usage**, choose **Qwen**, and click **Refresh**. A manual refresh opens and
closes a temporary Qwen tab in the dedicated profile. Qwen can renew its web token on page load. If
the session expires, sign in again in that profile. Background reads use the last measurement from
the running plugin and discard it when the weekly window ends.
