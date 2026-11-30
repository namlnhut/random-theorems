import shutil, subprocess, sys, tempfile, unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

class TheoremTool(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        shutil.copytree(ROOT / "scripts", self.root / "scripts")
        shutil.copytree(ROOT / "src" / "data", self.root / "src" / "data")
        self.data = self.root / "src" / "data" / "theorems"
        self.assertEqual(self.run_tool("add-category", "test-cat", "Test category").returncode, 0)

    def run_tool(self, *args):
        return subprocess.run([sys.executable, str(self.root / "scripts" / "theorems.py"), *args],
                              capture_output=True, text=True)

    def test_database_is_valid(self):
        self.assertEqual(self.run_tool("check").returncode, 0)

    def test_add_then_remove_restores_the_file(self):
        before = (self.data / "test-cat.json").read_bytes()
        self.assertEqual(self.run_tool("add", "test-cat", "Zz test", "A summary.", "--name", "Zz").returncode, 0)
        self.assertNotEqual((self.data / "test-cat.json").read_bytes(), before)
        self.assertEqual(self.run_tool("remove", "Zz test").returncode, 0)
        self.assertEqual((self.data / "test-cat.json").read_bytes(), before)

    def test_rejects_duplicate_title(self):
        self.run_tool("add", "test-cat", "Zz test", "A summary.")
        self.assertNotEqual(self.run_tool("add", "test-cat", "Zz test", "Again.").returncode, 0)

    def test_rejects_empty_summary(self):
        self.assertNotEqual(self.run_tool("add", "test-cat", "Zz test", " ").returncode, 0)

    def test_rejects_unknown_category(self):
        self.assertNotEqual(self.run_tool("add", "missing", "Zz test", "A summary.").returncode, 0)

    def test_check_detects_invalid_json(self):
        (self.data / "test-cat.json").write_text("[")
        self.assertNotEqual(self.run_tool("check").returncode, 0)

    def test_check_detects_unlisted_file(self):
        (self.data / "stray.json").write_text("[]")
        self.assertNotEqual(self.run_tool("check").returncode, 0)

if __name__ == "__main__":
    unittest.main()
