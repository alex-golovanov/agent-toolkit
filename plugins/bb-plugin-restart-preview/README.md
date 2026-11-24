# Restart Preview and Face Punch

Click **Restart Preview** in the open BB thread’s header. In a narrow pane or on a phone, BB moves
the action into the thread menu. The button sends a follow-up to that thread’s agent and queues it
when the agent is busy. It’s available in unarchived threads and leaves composer drafts untouched.

The agent uses the thread’s history to find the project preview, restore it if needed, and share the
verified link. Each click is a request to the agent. BB’s normal preview and terminal lifetimes
still apply.

## Face Punch

Click **Face Punch** beside the microphone in an expanded thread composer to ask the agent to step
back, check surrounding paths, and verify the original outcome. BB steers the running turn when
possible and queues the request when it has to wait. Any draft stays in the composer.

The button sends only **Face Punch** in chat. BB reads the review instructions from its user
`AGENTS.md` when starting or resuming an agent session. You can also address the agent as **Ray**.

The boxing glove glyph is from Hugeicons Free 4.3.5. See the [MIT notice](icons/LICENSE).

## Build and verify

Requires BB 0.50.1 or later and Plugin SDK 0.6.157 through 0.6.x. The plugin uses BB’s bundled
runtime without package dependencies.

```sh
bb plugin build plugins/bb-plugin-restart-preview
bun test plugins/bb-plugin-restart-preview/test
```

The tests load the compiled frontend with a fake BB SDK. They verify the action and message delivery
without sending a live message.

## Install locally

With explicit approval to register the plugin, install it from the collection root.

```sh
bb plugin install ./plugins/bb-plugin-restart-preview --yes
```

The local installation uses this directory. It can be disabled through BB’s Installed Plugins
settings.
