# Approval Requests

Approval Requests shows an approval in the current BB thread. **Deny** and **Approve** sit side by
side in the same styles BB uses for its built-in approvals. Clicking either button delivers the
decision to the waiting agent and records the request and decision in the thread.

Agents call `request_approval` when the user’s rules require sign-off. Paid requests include the
service, model, purpose, source assets, submissions, retry policy, and maximum total cost. Other
requests describe the action and its scope. The result applies to the displayed request. A denial,
timeout, cancellation, or invalid response leaves the action unapproved.

## Build and enable

Requires BB 0.50.1 and Plugin SDK 0.6.157 or later in the 0.6 series. The plugin uses BB’s own
runtime and build tools.

```sh
bb plugin build plugins/bb-plugin-approval-requests
bun test plugins/bb-plugin-approval-requests/test/approval.test.js
```

With approval to change the live BB installation, install the local plugin.

```sh
bb plugin install ./plugins/bb-plugin-approval-requests --yes
```

BB exposes the tool when it next constructs an agent session. The agent must always wait for the
user’s response and respect any additional permission requirements for the action.
