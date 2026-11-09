"""Write a loopback-only Caddy and macOS LaunchAgent configuration."""

from __future__ import annotations

import argparse
import json
import os
import plistlib
import shutil
from pathlib import Path


DEFAULT_ROOT = Path.home() / "Projects" / "preview-library"
DEFAULT_PORT = 8788
LABEL = "local.preview-library"


def _write_new_or_identical(path: Path, content: bytes) -> None:
    if path.exists():
        if path.read_bytes() != content:
            raise ValueError(f"existing configuration differs: {path}")
        return
    path.write_bytes(content)


def setup(
    library_root: str | Path = DEFAULT_ROOT,
    port: int = DEFAULT_PORT,
    caddy_path: str | Path | None = None,
    launch_agents_dir: str | Path | None = None,
) -> dict[str, str]:
    if not 1 <= port <= 65535:
        raise ValueError("port must be between 1 and 65535")
    selected_caddy = str(caddy_path) if caddy_path else shutil.which("caddy")
    if not selected_caddy or not Path(selected_caddy).is_file():
        raise ValueError("Caddy must already be installed and available in PATH")
    if not os.access(selected_caddy, os.X_OK):
        raise ValueError("Caddy binary is not executable")
    root = Path(library_root).expanduser().resolve()
    launch_dir = (
        Path(launch_agents_dir).expanduser()
        if launch_agents_dir
        else Path.home() / "Library" / "LaunchAgents"
    )
    public = root / "public"
    config_dir = root / "config"
    logs = root / "logs"
    for directory in (public, config_dir, logs, launch_dir):
        directory.mkdir(parents=True, exist_ok=True)
    config = config_dir / "Caddyfile"
    plist = launch_dir / f"{LABEL}.plist"
    caddyfile = f"""{{
\tadmin off
\tauto_https off
}}
http://127.0.0.1:{port} {{
\tbind 127.0.0.1
\troot * {json.dumps(str(public))}
\t@hidden path_regexp hidden (^|/)\\.
\trespond @hidden 404
\theader Cache-Control "no-cache"
\tfile_server
}}
"""
    service = {
        "Label": LABEL,
        "ProgramArguments": [
            selected_caddy,
            "run",
            "--config",
            str(config),
            "--adapter",
            "caddyfile",
        ],
        "RunAtLoad": True,
        "KeepAlive": True,
        "ThrottleInterval": 10,
        "WorkingDirectory": str(root),
        "StandardOutPath": str(logs / "server.out.log"),
        "StandardErrorPath": str(logs / "server.err.log"),
    }
    _write_new_or_identical(config, caddyfile.encode("utf-8"))
    _write_new_or_identical(plist, plistlib.dumps(service, sort_keys=True))
    return {
        "library_root": str(root),
        "caddyfile": str(config),
        "launch_agent": str(plist),
        "url": f"http://127.0.0.1:{port}/",
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=DEFAULT_ROOT)
    parser.add_argument("--port", type=int, default=DEFAULT_PORT)
    parser.add_argument("--caddy", type=Path)
    parser.add_argument("--launch-agents-dir", type=Path)
    arguments = parser.parse_args()
    try:
        result = setup(
            arguments.root,
            arguments.port,
            arguments.caddy,
            arguments.launch_agents_dir,
        )
    except (OSError, ValueError) as error:
        parser.error(str(error))
    print(json.dumps(result, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
