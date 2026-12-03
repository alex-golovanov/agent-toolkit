# Approval Requests

Approval Requests shows a card above the BB thread composer. The card stays visible until the user
chooses **Deny**, **Approve**, or **×**. Requests are stored on the BB server and have no expiry.

Agents call `request_approval` when the user’s rules require sign-off. Paid requests include the
service, model, purpose, source assets, submissions, retry policy, and maximum total cost. Other
requests describe the action and its scope.

The tool returns the pending request ID. **Deny** and **Approve** send the decision and exact scope
to the same thread. **×** dismisses the request without opening a new agent turn. A saved decision
whose delivery can’t be confirmed stays visible until dismissed. Each approval applies once to the
specific request shown.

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

BB exposes the tool when it next constructs an agent session. The agent must wait for the user’s
decision and respect any additional permission requirements for the action.
