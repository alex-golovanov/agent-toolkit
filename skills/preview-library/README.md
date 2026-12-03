# Preview Library

One local static server for HTML reports, diagrams, and prototypes created by any harness. The skill
and scripts live in Agent Toolkit; published snapshots live in a dedicated local library. No package
installation is required when Python 3.11+ and Caddy 2 are already available.

## Local setup

The service setup writes the Caddyfile into the library and a user LaunchAgent plist into
`~/Library/LaunchAgents`. It binds Caddy to `127.0.0.1:8788` and serves only the library's `public`
tree. It does not start the service or add the skill to an agent automatically. The LaunchAgent
starts Caddy through a clean environment so unrelated user-session credentials are not inherited.

From the Agent Toolkit repository root:

```sh
python3 skills/preview-library/scripts/setup_service.py
caddy validate --config "$HOME/Projects/preview-library/config/Caddyfile" --adapter caddyfile
launchctl bootstrap "gui/$(id -u)" "$HOME/Library/LaunchAgents/local.preview-library.plist"
```

Check the process and socket:

```sh
launchctl print "gui/$(id -u)/local.preview-library"
lsof -nP -iTCP:8788 -sTCP:LISTEN
```

The listener must say `127.0.0.1:8788`. The LaunchAgent starts at login and restarts Caddy after a
process failure. It does not serve while the Mac sleeps, is off, or before the user login session
starts. To restart a loaded service, run
`launchctl kickstart -k "gui/$(id -u)/local.preview-library"`. To stop it, run
`launchctl bootout "gui/$(id -u)/local.preview-library"`. Service logs are under the library's
`logs` directory. The Caddyfile and published content are under `~/Projects/preview-library` by
default.

## Publish

```sh
python3 skills/preview-library/scripts/preview_library.py publish path/to/report.html --project example --document report
python3 skills/preview-library/scripts/preview_library.py publish path/to/built-site --project example --document prototype
```

The output is JSON with `latest_url`, `version_url`, and `revision`. Each publication creates an
immutable copy under `public/p/<project>/<document>/v/`. The stable `latest` symlink points to the
current copy. A `current.json` symlink follows `latest`, so the revision watcher and the page switch
together. Old versions remain available after source files or worktrees are removed.

The HTML file must be UTF-8. A bundle must have `index.html` at its root and must not contain
symlinks or hidden entries. Only publish files intended for local viewing. The service does not
expose the rest of the Projects directory.

## Global skill registration

The repository is the single source of skill content. On a machine with both BB and Codex, register
that same directory in each user skill root, using a symlink rather than two editable copies:

```sh
ln -s "$PWD/skills/preview-library" "$HOME/.agents/skills/preview-library"
ln -s "$PWD/skills/preview-library" "$HOME/.bb/skills/preview-library"
```

Run those commands from the Agent Toolkit repository root only after checking that the destination
names are free. New agent sessions discover the skill; an existing conversation may retain the skill
catalog it started with. The publisher also works manually without the skill.

## Recovery

If the exact preview URL stops responding, inspect the LaunchAgent and logs, then restart it with
`launchctl kickstart -k` as above. If the LaunchAgent was removed from the current login session,
run the `bootstrap` command again. The published snapshots remain on disk while the server is
stopped. For a new port or library location, create a reviewed configuration change. The setup
script refuses to overwrite a differing config unless `--replace` is passed; reload the LaunchAgent
after an approved replacement.
