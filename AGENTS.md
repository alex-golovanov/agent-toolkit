# Agent Toolkit

This is a public collection of skills and plugins. Use American English in code, documentation,
prompts, and public output. Preserve third-party copyright notices.

- Read the relevant plugin's README and skill instructions before changing it.
- Keep plugin resources inside their plugin directory; support relocated copies.
- Do not install tools, dependencies, or skills on the owner's computer. The owner installs them.
  Dependency changes require explicit approval. The approved development tools are Ruff, pytest,
  Oxfmt, and markdownlint-cli2.
- Do not register plugins or enable hooks as part of ordinary development.
- Write regression tests for changed behavior. Use temporary directories for outputs; tests must not
  mutate live runtime data.
- Run `make format` and `make check` before completing code changes. If tooling is missing, run
  `make test-stdlib` and `make validate`, and report the missing checks explicitly. Never claim the
  complete gate passed when it did not.
- Commit completed logical changes. Never bypass `.gitignore`, and do not push without a direct user
  instruction. Report which commits remain local.
- Do not call paid models or services for tests without explicit authorization.
- Save prompt artifacts as Markdown. Do not generate archives unless requested.

## Public repository boundary

- Never put private project material in this repository. This includes project-specific skills,
  runbooks, prompts, internal names, file paths, URLs, source records, media, personal corpora,
  profiles, and credentials. Keep that material in its owning private project or an approved
  local-only location. Publish a generic adaptation only after the owner approves the exact
  sanitized material and public destination.
- Before any public push or pull request, verify the destination and its visibility. Review the full
  outgoing commit range, including paths, diffs, and commit messages for files later removed or
  renamed. A push instruction covers the stated scope. Obtain specific approval before releasing
  unrelated work, and exclude all private material from every public ref.
- Block public uploads while any outgoing material is private or of uncertain origin. If private
  material is already exposed, report the affected branches, tags, and pull requests to the owner.
  Verify the repaired history before any authorized force-push.

The repository validator enforces this collection's deliberately narrow metadata conventions. It is
not a complete implementation of every agent's plugin schema.
