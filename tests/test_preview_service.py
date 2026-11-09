import importlib.util
import plistlib
import tempfile
import unittest
from pathlib import Path


SCRIPT = Path(__file__).resolve().parents[1] / "skills/preview-library/scripts/setup_service.py"
spec = importlib.util.spec_from_file_location("setup_service", SCRIPT)
setup_service = importlib.util.module_from_spec(spec)
spec.loader.exec_module(setup_service)


class ServiceSetupTests(unittest.TestCase):
    def setUp(self):
        self.scratch = tempfile.TemporaryDirectory()
        self.addCleanup(self.scratch.cleanup)
        self.base = Path(self.scratch.name)
        self.binary = self.base / "caddy"
        self.binary.write_text("#!/bin/sh\nexit 0\n", encoding="utf-8")
        self.binary.chmod(0o755)

    def test_generates_loopback_service_for_public_subtree(self):
        root = self.base / "library"
        agents = self.base / "LaunchAgents"
        result = setup_service.setup(root, 8788, self.binary, agents)
        config = Path(result["caddyfile"]).read_text(encoding="utf-8")
        service = plistlib.loads(Path(result["launch_agent"]).read_bytes())
        self.assertIn("http://127.0.0.1:8788", config)
        self.assertIn("bind 127.0.0.1", config)
        self.assertIn(str(root.resolve() / "public"), config)
        self.assertNotIn("browse", config)
        self.assertIn("respond @hidden 404", config)
        self.assertEqual(service["ProgramArguments"][:2], ["/usr/bin/env", "-i"])
        self.assertIn(str(self.binary), service["ProgramArguments"])
        self.assertEqual(service["WorkingDirectory"], str(root.resolve()))
        self.assertTrue(service["RunAtLoad"])
        self.assertTrue(service["KeepAlive"])
        self.assertEqual(result["url"], "http://127.0.0.1:8788/")
        self.assertEqual(setup_service.setup(root, 8788, self.binary, agents), result)

    def test_refuses_to_overwrite_changed_service_configuration(self):
        root = self.base / "library"
        agents = self.base / "LaunchAgents"
        result = setup_service.setup(root, 8788, self.binary, agents)
        Path(result["caddyfile"]).write_text("custom config", encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "differs"):
            setup_service.setup(root, 8788, self.binary, agents)
        setup_service.setup(root, 8788, self.binary, agents, replace=True)
        self.assertIn("bind 127.0.0.1", Path(result["caddyfile"]).read_text())

    def test_requires_existing_executable_caddy(self):
        with self.assertRaisesRegex(ValueError, "already be installed"):
            setup_service.setup(self.base / "library", 8788, self.base / "missing", self.base)


if __name__ == "__main__":
    unittest.main()
