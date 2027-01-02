"""Stdlib unittest tests for Wave G40 pipeline optimizations (zero-dependency CI safe)."""

from __future__ import annotations

import json
import runpy
import sys
import tempfile
import types
import unittest
from collections import deque
from pathlib import Path
from unittest import mock

PIPELINE_DIR = Path(__file__).resolve().parent.parent

try:
    import numpy as np
    from PIL import Image, ImageFilter

    HAS_NUMPY_PIL = True
except ImportError:  # pragma: no cover — hosted CI installs only stdlib + ruff + pytest
    HAS_NUMPY_PIL = False


def _load_module_with_stubs(script_path: Path) -> dict:
    """Load a pipeline script with lightweight numpy/PIL stubs when not installed."""
    fake_np = types.ModuleType("numpy")
    fake_np.ndarray = object  # type: ignore[attr-defined]
    fake_pil = types.ModuleType("PIL")
    fake_pil.Image = types.SimpleNamespace(Image=object)  # type: ignore[attr-defined]
    fake_pil.ImageDraw = types.SimpleNamespace()  # type: ignore[attr-defined]
    fake_pil.ImageFilter = types.SimpleNamespace()  # type: ignore[attr-defined]
    stubs = {
        "numpy": fake_np,
        "PIL": fake_pil,
        "PIL.Image": fake_pil.Image,
        "PIL.ImageDraw": fake_pil.ImageDraw,
        "PIL.ImageFilter": fake_pil.ImageFilter,
    }
    with mock.patch.dict(sys.modules, stubs):
        return runpy.run_path(str(script_path), run_name="_test_module")


def _extract_runs_stdlib(grid: list[list[bool]]) -> tuple[list[int], list[int], list[int], list[int]]:
    h = len(grid)
    w = len(grid[0]) if h else 0
    starts_y: list[int] = []
    starts_x: list[int] = []
    ends_x: list[int] = []
    offsets: list[int] = [0]
    for y in range(h):
        x = 0
        row = grid[y]
        while x < w:
            if row[x]:
                x0 = x
                while x < w and row[x]:
                    x += 1
                starts_y.append(y)
                starts_x.append(x0)
                ends_x.append(x)
            else:
                x += 1
        offsets.append(len(starts_y))
    return starts_y, starts_x, ends_x, offsets


def _pixel_bfs_stdlib(grid: list[list[bool]]) -> list[list[bool]]:
    h = len(grid)
    w = len(grid[0]) if h else 0
    vis = [[False] * w for _ in range(h)]
    q: deque[tuple[int, int]] = deque()
    for x in range(w):
        for y in (0, h - 1):
            if grid[y][x] and not vis[y][x]:
                vis[y][x] = True
                q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if grid[y][x] and not vis[y][x]:
                vis[y][x] = True
                q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and grid[ny][nx] and not vis[ny][nx]:
                vis[ny][nx] = True
                q.append((ny, nx))
    return vis


class TestWaveG40PipelinePerf(unittest.TestCase):
    def test_flood_run_graph_matches_pixel_bfs_zero_deps(self) -> None:
        ns = _load_module_with_stubs(PIPELINE_DIR / "cutout_plates.py")
        flood_run_graph = ns["_flood_run_graph"]

        # 24x32 grid with border-connected sky, a sealed interior hole, and a U-shaped inlet.
        h, w = 24, 32
        grid = [[True] * w for _ in range(h)]
        # Sealed hull box enclosing a True interior pocket (must NOT be flooded).
        for y in range(6, 18):
            for x in range(4, 15):
                grid[y][x] = False
        for y in range(9, 15):
            for x in range(7, 12):
                grid[y][x] = True
        # U-shaped bay open at top-right (MUST be flooded through serpentine path).
        for y in range(4, 20):
            for x in range(18, 29):
                grid[y][x] = False
        for y in range(4, 17):
            grid[y][23] = True
        for x in range(20, 27):
            grid[16][x] = True
        for y in range(7, 17):
            grid[y][20] = True
            grid[y][26] = True

        sy, sx, ex, offsets = _extract_runs_stdlib(grid)
        run_vis = flood_run_graph(sy, sx, ex, offsets, h, w)
        got = [[False] * w for _ in range(h)]
        for rid, flag in enumerate(run_vis):
            if flag:
                y = sy[rid]
                for x in range(sx[rid], ex[rid]):
                    got[y][x] = True

        expected = _pixel_bfs_stdlib(grid)
        self.assertEqual(got, expected)
        # Sealed pocket stays False; serpentine bay reaches interior True.
        self.assertFalse(got[12][9])
        self.assertTrue(got[10][20])
        self.assertTrue(got[10][26])

    def test_build_pack_batches_subjects_in_single_blender_invocation_zero_deps(self) -> None:
        ns = _load_module_with_stubs(PIPELINE_DIR / "build_pack.py")
        main_fn = ns["main"]
        headings = ns["HEADINGS"]

        with tempfile.TemporaryDirectory() as td:
            tmp_path = Path(td)
            meshes = tmp_path / "meshes"
            assets = tmp_path / "assets"
            meshes.mkdir()
            subjects = [
                "galleon__01-pristine__sails-full",
                "galleon__02-weathered__sails-full",
                "galleon__03-damaged__sails-reefed",
            ]
            for sid in subjects:
                (meshes / f"{sid}.glb").write_bytes(b"glb")

            invocations: list[list[str]] = []
            manifest_payloads: list[list[dict]] = []

            class _FakeProc:
                def __init__(self, stdout: str) -> None:
                    self.returncode = 0
                    self.stdout = stdout
                    self.stderr = ""

            def fake_run(cmd: list[str], capture_output: bool = True, text: bool = True):
                invocations.append(cmd)
                idx = cmd.index("--batch-manifest")
                jobs = json.loads(Path(cmd[idx + 1]).read_text(encoding="utf-8"))
                manifest_payloads.append(jobs)
                lines = []
                for job in jobs:
                    (Path(job["out"]) / "albedo").mkdir(parents=True, exist_ok=True)
                    lines.append(f"STAGE3 DONE {job['subject']} views=8 passes=albedo")
                return _FakeProc("\n".join(lines))

            def fake_sheet(subject_dir: Path, subject_id: str) -> Path:
                p = subject_dir / "preview" / "contact_sheet.png"
                p.parent.mkdir(parents=True, exist_ok=True)
                p.write_bytes(b"png")
                return p

            def fake_measure(subject_dir: Path) -> dict:
                return {h: {"transparent_pct": 50.0, "bbox": [1, 1, 10, 10]} for h in headings}

            g = main_fn.__globals__
            g["REPO"] = tmp_path
            g["contact_sheet"] = fake_sheet
            g["measure"] = fake_measure
            argv = [
                "build_pack.py",
                "--hull", "galleon",
                "--meshes", str(meshes),
                "--assets", str(assets),
                "--blender", "blender-fake",
                "--size", "32",
                "--passes", "albedo",
            ]
            with mock.patch.object(g["subprocess"], "run", fake_run), mock.patch.object(
                sys, "argv", argv
            ):
                rc = main_fn()

            self.assertEqual(rc, 0)
            self.assertEqual(len(invocations), 1)
            self.assertEqual([j["subject"] for j in manifest_payloads[0]], subjects)
            pack = json.loads((tmp_path / "hulls" / "galleon" / "pack.json").read_text(encoding="utf-8"))
            self.assertEqual(pack["subjects"], subjects)

    @unittest.skipUnless(HAS_NUMPY_PIL, "numpy/Pillow optional in minimal CI")
    def test_full_numpy_pil_cutout_and_checkerboard_parity(self) -> None:
        if str(PIPELINE_DIR) not in sys.path:
            sys.path.insert(0, str(PIPELINE_DIR))
        import build_pack
        import cutout_plates

        rng = np.random.default_rng(1234)
        rgb = np.full((64, 96, 3), 180, dtype=np.uint8)
        rgb[20:50, 20:56] = (90, 60, 40)
        rgb[28:42, 28:48] = 180  # sealed pocket
        rgb[10:22, 60:86] = (50, 40, 30)
        rgb[12:20, 62:84] = 180  # thin 2px rigging pocket
        rgb[0, 5] = (10, 10, 10)
        noise = rng.integers(-4, 5, size=rgb.shape)
        rgb = np.clip(rgb.astype(np.int16) + noise, 0, 255).astype(np.uint8)

        for bridge in (0, 3):
            got = cutout_plates.edge_flood_alpha(rgb, tol=10, bridge=bridge)
            border = np.concatenate([rgb[0, :], rgb[-1, :], rgb[:, 0], rgb[:, -1]])
            bg = np.median(border, axis=0)
            within = np.abs(rgb.astype(np.int16) - bg.astype(np.int16)).max(axis=2) <= 10
            if bridge > 0:
                m = Image.fromarray((within * 255).astype(np.uint8)).filter(
                    ImageFilter.MaxFilter(2 * bridge + 1)
                )
                fm = np.asarray(m) > 127
            else:
                fm = within
            ref = np.asarray(_pixel_bfs_stdlib(fm.tolist()), dtype=bool) & within
            self.assertTrue(np.array_equal(got, ref), f"mismatch for bridge={bridge}")

        self.assertTrue(cutout_plates.edge_flood_alpha(rgb, tol=10, bridge=3)[16, 72])
        self.assertFalse(cutout_plates.edge_flood_alpha(rgb, tol=10, bridge=0)[16, 72])
        self.assertFalse(cutout_plates.edge_flood_alpha(rgb, tol=10, bridge=3)[35, 38])

        tile = build_pack._checkerboard(32, 32)
        arr = np.asarray(tile)
        self.assertEqual(tuple(arr[0, 0]), (70, 70, 78))
        self.assertEqual(tuple(arr[0, 16]), (52, 52, 60))
        self.assertEqual(tuple(arr[16, 16]), (70, 70, 78))


if __name__ == "__main__":
    unittest.main()
