"""Exercise entry points using only temporary inputs and the standard library."""

import contextlib
import io
import json
from pathlib import Path
import runpy
import shutil
import sys
import tempfile
from types import SimpleNamespace
import unittest
from unittest.mock import patch


class PipelinePortability(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.canon = self.root / "custom canon"
        self.canon.mkdir()
        (self.canon / "demo.md").write_text('---\n{"id":"demo"}\n---', encoding="utf-8")
        self.store = self.root / "mesh store"
        folder = self.store / "demo-normalised"
        folder.mkdir(parents=True)
        (folder / "demo__01-pristine__sails-open.glb").touch()
        self.out = self.root / "output"
        self.args = ["--canon", str(self.canon), "--store", str(self.store),
                     "--out", str(self.out), "--blender", "fake-blender"]

    def test_script_and_module_help_without_hull_files(self):
        # The ladder scans its sibling hulls directory at import time.
        source = Path(__file__).resolve().parents[1]
        scripts = self.root / "pipeline"
        scripts.mkdir()
        for name in ("build_ladder_workflow", "build_mesh_workflow", "build_full_workflow"):
            shutil.copyfile(source / f"{name}.py", scripts / f"{name}.py")
        for name in ("build_full_workflow", "build_mesh_workflow"):
            for module in (True, False):
                entry = self.root if module else scripts
                output = io.StringIO()
                with self.subTest(name=name, module=module), patch.dict(sys.modules), \
                        patch.object(sys, "path", [str(entry), *sys.path]), \
                        patch.object(sys, "argv", [name, "--help"]), \
                        contextlib.redirect_stdout(output):
                    with self.assertRaises(SystemExit) as exit_code:
                        if module:
                            runpy.run_module(f"pipeline.{name}", run_name="__main__")
                        else:
                            runpy.run_path(str(scripts / f"{name}.py"), run_name="__main__")
                    self.assertEqual(exit_code.exception.code, 0)
                    self.assertIn("--hull", output.getvalue())

    def run_cli(self, name, args, **stubs):
        source = Path(__file__).resolve().parents[1] / f"{name}.py"
        # The fixture uses the JSON subset of YAML. No package installation needed.
        with patch.dict(sys.modules, yaml=SimpleNamespace(safe_load=json.loads)):
            main = runpy.run_path(str(source))["main"]
        with patch.dict(main.__globals__, stubs), patch.object(sys, "argv", [name, *args]), \
                contextlib.redirect_stdout(io.StringIO()) as output:
            self.assertEqual(main(), 0)
            return output.getvalue()

    def test_pristine_prompt_and_workflow_use_custom_canon(self):
        args = ["--hull", "demo", "--canon", str(self.canon)]
        def prompt(hull):
            return hull["id"]

        self.assertEqual(self.run_cli("build_pristine_workflow", args + ["--show-prompt"],
                                      pristine_prompt=prompt).strip(), "demo")
        graph = self.run_cli("build_pristine_workflow", args + ["--plate-only"],
                             pristine_prompt=prompt)
        self.assertIn("1", json.loads(graph))

    def test_dry_run_never_launches_or_writes(self):
        with patch("subprocess.run", side_effect=AssertionError("unexpected launch")):
            output = self.run_cli("build_training_set", self.args + ["--dry-run"],
                                  caption=lambda *args: "demo caption")
        self.assertIn("demo caption", output)
        self.assertFalse(self.out.exists())

    def test_renderer_command_uses_overrides_without_launching(self):
        with patch("shutil.which", return_value="fake-blender"), \
                patch("subprocess.run", side_effect=RuntimeError("captured")) as launch:
            with self.assertRaisesRegex(RuntimeError, "captured"):
                self.run_cli("build_training_set", self.args)
        command = launch.call_args.args[0]
        self.assertEqual(command[0], "fake-blender")
        self.assertEqual(Path(command[command.index("--glb") + 1]).parent,
                         self.store / "demo-normalised")

    def test_missing_inputs_explain_the_relevant_option(self):
        for name, args, flag in (
            ("build_pristine_workflow", ["--hull", "missing", "--canon", str(self.canon)], "--canon"),
            ("build_training_set", self.args + ["--only", "missing"], "--canon"),
            ("build_training_set", self.args + ["--store", str(self.out)], "--store"),
            ("build_training_set", self.args, "--blender"),
        ):
            with self.subTest(flag=flag), patch("shutil.which", return_value=None), \
                    contextlib.redirect_stderr(io.StringIO()) as error:
                with self.assertRaises(SystemExit) as exit_code:
                    self.run_cli(name, args)
                self.assertEqual(exit_code.exception.code, 2)
                self.assertIn(flag, error.getvalue().splitlines()[-1])
        self.assertFalse(self.out.exists())
