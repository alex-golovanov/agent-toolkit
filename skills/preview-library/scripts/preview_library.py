"""Publish stable, versioned HTML previews without a framework dependency."""

from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import re
import secrets
import shutil
import tempfile
from pathlib import Path


SLUG = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*\Z")
DEFAULT_PORT = 8788
DEFAULT_ROOT = Path.home() / "Projects" / "preview-library"


def _slug(value: str, label: str) -> str:
    if not SLUG.fullmatch(value):
        raise ValueError(f"{label} must use lowercase letters, digits, and single hyphens")
    return value


def _source(path: str | Path, root: Path) -> Path:
    supplied = Path(path).expanduser()
    if supplied.is_symlink():
        raise ValueError("source symlink is not allowed")
    source = supplied.resolve(strict=True)
    if source.is_relative_to(root.resolve()):
        raise ValueError("source must be outside the preview library")
    if source.is_dir():
        if not (source / "index.html").is_file():
            raise ValueError("bundle must contain index.html at its root")
        for current, dirs, files in os.walk(source, followlinks=False):
            for name in [*dirs, *files]:
                if (Path(current) / name).is_symlink():
                    raise ValueError("bundle contains a symlink")
                if name.startswith("."):
                    raise ValueError("bundle contains a hidden file or directory")
    elif not source.is_file() or source.suffix.lower() not in {".html", ".htm"}:
        raise ValueError("source must be an HTML file or a directory containing index.html")
    return source


def _copy_source(source: Path, stage: Path) -> None:
    if source.is_file():
        shutil.copy2(source, stage / "index.html")
        return
    for current, dirs, files in os.walk(source, followlinks=False):
        here = Path(current)
        destination = stage / here.relative_to(source)
        destination.mkdir(parents=True, exist_ok=True)
        for name in [*dirs, *files]:
            if (here / name).is_symlink():
                raise ValueError("bundle contains a symlink")
            if name.startswith("."):
                raise ValueError("bundle contains a hidden file or directory")
        for name in files:
            shutil.copy2(here / name, destination / name, follow_symlinks=False)


def _watcher(revision: str) -> str:
    revision_literal = json.dumps(revision)
    return f"""<script data-preview-library-watcher>
(() => {{
  if (!/\\/latest\\/(?:index\\.html)?$/.test(location.pathname)) return;
  const publishedRevision = {revision_literal};
  const marker = new URL('../current.json', location.href);
  async function check() {{
    try {{
      const response = await fetch(marker, {{cache: 'no-store'}});
      if (!response.ok) return;
      const current = await response.json();
      if (current.revision && current.revision !== publishedRevision) {{
        const next = new URL(location.href);
        next.searchParams.set('previewRevision', current.revision);
        location.replace(next.href);
      }}
    }} catch (_) {{ /* A stopped local server must not break the document. */ }}
  }}
  setInterval(check, 2500);
}})();
</script>"""


def _inject_watcher(index: Path, revision: str) -> None:
    html = index.read_text(encoding="utf-8")
    watcher = _watcher(revision)
    match = re.search(r"</body\s*>", html, flags=re.IGNORECASE)
    if match:
        html = html[: match.start()] + watcher + "\n" + html[match.start() :]
    else:
        html += "\n" + watcher + "\n"
    index.write_text(html, encoding="utf-8")


def publish(
    source: str | Path,
    project: str,
    document: str,
    library_root: str | Path = DEFAULT_ROOT,
    port: int = DEFAULT_PORT,
) -> dict[str, str]:
    """Copy source to an immutable revision and atomically switch latest."""
    _slug(project, "project")
    _slug(document, "document")
    if not 1 <= port <= 65535:
        raise ValueError("port must be between 1 and 65535")
    root = Path(library_root).expanduser()
    selected = _source(source, root)
    document_root = root / "public" / "p" / project / document
    versions = document_root / "v"
    versions.mkdir(parents=True, exist_ok=True)
    staging_root = root / ".staging"
    staging_root.mkdir(parents=True, exist_ok=True)
    revision = dt.datetime.now(dt.timezone.utc).strftime("%Y%m%dT%H%M%S%fZ")
    revision += "-" + secrets.token_hex(3)
    stage = Path(tempfile.mkdtemp(prefix="publish-", dir=staging_root))
    final = versions / revision
    try:
        _copy_source(selected, stage)
        _inject_watcher(stage / "index.html", revision)
        (stage / "current.json").write_text(
            json.dumps({"revision": revision}, separators=(",", ":")) + "\n",
            encoding="utf-8",
        )
        os.replace(stage, final)
        latest_temp = document_root / f".latest-{revision}"
        latest_temp.symlink_to(Path("v") / revision, target_is_directory=True)
        current_link = document_root / "current.json"
        if not current_link.is_symlink():
            current_temp = document_root / f".current-{revision}"
            current_temp.symlink_to(Path("latest") / "current.json")
            os.replace(current_temp, current_link)
        os.replace(latest_temp, document_root / "latest")
    finally:
        if stage.exists():
            shutil.rmtree(stage)
    base = f"http://127.0.0.1:{port}/p/{project}/{document}"
    return {
        "revision": revision,
        "latest_url": f"{base}/latest/",
        "version_url": f"{base}/v/{revision}/",
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    publish_command = commands.add_parser("publish", help="publish a file or bundle")
    publish_command.add_argument("source", type=Path)
    publish_command.add_argument("--project", required=True)
    publish_command.add_argument("--document", required=True)
    publish_command.add_argument("--root", type=Path, default=DEFAULT_ROOT)
    publish_command.add_argument("--port", type=int, default=DEFAULT_PORT)
    arguments = parser.parse_args()
    try:
        result = publish(
            arguments.source,
            arguments.project,
            arguments.document,
            arguments.root,
            arguments.port,
        )
    except (OSError, UnicodeError, ValueError) as error:
        parser.error(str(error))
    print(json.dumps(result, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
