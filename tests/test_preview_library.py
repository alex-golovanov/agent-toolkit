import importlib.util
import json
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[1] / "skills/preview-library/scripts/preview_library.py"
spec = importlib.util.spec_from_file_location("preview_library", SCRIPT)
preview_library = importlib.util.module_from_spec(spec)
if SCRIPT.exists():
    spec.loader.exec_module(preview_library)


class PreviewLibraryTests(unittest.TestCase):
    def setUp(self):
        self.scratch = tempfile.TemporaryDirectory()
        self.addCleanup(self.scratch.cleanup)
        self.base = Path(self.scratch.name)
        self.root = self.base / "library"

    def test_file_publication_preserves_prior_version_and_source(self):
        source = self.base / "diagram.html"
        original = "<!doctype html><title>First</title><body>one</body>"
        source.write_text(original, encoding="utf-8")

        first = preview_library.publish(source, "project-one", "diagram", self.root, 8788)
        document = self.root / "public/p/project-one/diagram"
        self.assertEqual(source.read_text(encoding="utf-8"), original)
        self.assertIn("/latest/", first["latest_url"])
        self.assertIn(f"/v/{first['revision']}/", first["version_url"])
        self.assertEqual((document / "latest").readlink(), Path("v") / first["revision"])
        self.assertIn("one", (document / "v" / first["revision"] / "index.html").read_text())
        self.assertEqual(
            json.loads((document / "current.json").read_text())["revision"], first["revision"]
        )

        source.write_text("<!doctype html><title>Second</title><body>two</body>", encoding="utf-8")
        second = preview_library.publish(source, "project-one", "diagram", self.root, 8788)
        self.assertNotEqual(first["revision"], second["revision"])
        self.assertIn("one", (document / "v" / first["revision"] / "index.html").read_text())
        self.assertIn("two", (document / "latest/index.html").read_text())
        self.assertEqual(
            json.loads((document / "current.json").read_text())["revision"], second["revision"]
        )

    def test_bundle_keeps_relative_assets_and_rejects_links(self):
        source = self.base / "bundle"
        source.mkdir()
        (source / "index.html").write_text('<img src="assets/shape.svg">', encoding="utf-8")
        (source / "assets").mkdir()
        (source / "assets/shape.svg").write_text("<svg></svg>", encoding="utf-8")
        result = preview_library.publish(source, "project", "bundle", self.root, 8788)
        published = self.root / "public/p/project/bundle/v" / result["revision"]
        self.assertEqual((published / "assets/shape.svg").read_text(), "<svg></svg>")
        self.assertEqual(list((self.root / ".staging").iterdir()), [])
        (source / "assets/outside").symlink_to(self.base / "elsewhere")
        with self.assertRaisesRegex(ValueError, "symlink"):
            preview_library.publish(source, "project", "bundle", self.root, 8788)
        self.assertEqual(
            (self.root / "public/p/project/bundle/latest").readlink(),
            Path("v") / result["revision"],
        )
        (source / "assets/outside").unlink()
        (source / ".env").write_text("private", encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "hidden"):
            preview_library.publish(source, "project", "bundle", self.root, 8788)

    def test_rejects_invalid_slugs_and_missing_index(self):
        source = self.base / "source.html"
        source.write_text("<h1>Ready</h1>", encoding="utf-8")
        for slug in ("../escape", "CAPS", "two words", "-leading", "trailing-"):
            with self.subTest(slug=slug), self.assertRaises(ValueError):
                preview_library.publish(source, slug, "diagram", self.root, 8788)
        bundle = self.base / "empty"
        bundle.mkdir()
        with self.assertRaisesRegex(ValueError, "index.html"):
            preview_library.publish(bundle, "project", "diagram", self.root, 8788)

    def test_published_watcher_is_inert_for_version_urls(self):
        source = self.base / "index.html"
        original = "<html><body><h1>Ready</h1></body></html>"
        source.write_text(original, encoding="utf-8")
        result = preview_library.publish(source, "project", "diagram", self.root, 8788)
        published = (
            self.root / "public/p/project/diagram/v" / result["revision"] / "index.html"
        ).read_text()
        self.assertEqual(source.read_text(encoding="utf-8"), original)
        self.assertIn("current.json", published)
        self.assertIn("latest", published)
        self.assertIn("cache: 'no-store'", published)
        self.assertIn(result["revision"], published)

    def test_watcher_appends_to_fragment_without_body_tag(self):
        source = self.base / "fragment.html"
        source.write_text("<h1>Fragment</h1>", encoding="utf-8")
        result = preview_library.publish(source, "project", "fragment", self.root, 8788)
        published = (
            self.root / "public/p/project/fragment/v" / result["revision"] / "index.html"
        ).read_text()
        self.assertIn("<h1>Fragment</h1>", published)
        self.assertIn("current.json", published)


if __name__ == "__main__":
    unittest.main()
