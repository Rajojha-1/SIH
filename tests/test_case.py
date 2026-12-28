import json
from pathlib import Path
import subprocess
import sys
import unittest

from phase4_matching.evidence_score import evaluate_vessel, parse_dm_to_dd, haversine_distance

ROOT = Path(__file__).resolve().parents[1]


def load(name):
    return json.loads((ROOT / name).read_text(encoding="utf-8"))


class TestCaseStudy(unittest.TestCase):
    def test_replay(self):
        result = evaluate_vessel(load("oceantrace-ui/src/data/origin.json"),
                                 load("phase3_ais/wakashio_ground_truth.json"))
        self.assertEqual(result, load("oceantrace-ui/src/data/validation.json"))
        self.assertEqual(result, load("phase4_matching/validation_record.json"))

    def test_synthetic_flag(self):
        result = evaluate_vessel(load("phase2_drift/outputs/origin.json"),
                                 load("phase3_ais/wakashio_ground_truth.json"))
        self.assertTrue(result["SYNTHETIC_TEST_DATA"])
        self.assertIn("WARNING", result)

    def test_coordinates(self):
        self.assertAlmostEqual(parse_dm_to_dd("020°30.0'S"), -20.5)
        self.assertEqual(parse_dm_to_dd("057°15'E"), 57.25)
        self.assertAlmostEqual(haversine_distance(0, 0, 0, 1), 111.195, places=3)
        for invalid in ("", None, "91°00'N", "57°61'E"):
            with self.assertRaises(ValueError):
                parse_dm_to_dd(invalid)

    def test_sar_export(self):
        features = load("oil_spill_candidates_db30.geojson")["features"]
        self.assertEqual(len(features), 12)
        area = sum(f["properties"]["area_km2"] for f in features)
        self.assertAlmostEqual(area, 17.23, places=2)

    def test_missing_file_fails(self):
        result = subprocess.run(
            [sys.executable, "phase4_matching/scoring.py", "--origin", "missing/input.json"],
            cwd=ROOT, capture_output=True)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn(b"Missing input", result.stdout)
