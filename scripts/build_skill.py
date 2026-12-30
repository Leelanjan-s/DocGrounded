#!/usr/bin/env python3
"""Package the standalone doc-intelligence Agent Skill into dist/doc-intelligence/ and zip."""

import shutil
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKILL_SRC = ROOT / "skills" / "doc-intelligence"
CORE_SRC = ROOT / "packages" / "doc_intel_core"
LICENSE_SRC = ROOT / "LICENSE"
DIST_DIR = ROOT / "dist"
OUT_DIR = DIST_DIR / "doc-intelligence"
ZIP_PATH = DIST_DIR / "doc-intelligence.zip"
AGENSI_ZIP_PATH = DIST_DIR / "docgrounded-doc-intelligence.zip"
AGENSI_ROOT = "docgrounded-doc-intelligence"


def build() -> None:
    if OUT_DIR.exists():
        shutil.rmtree(OUT_DIR)
    DIST_DIR.mkdir(parents=True, exist_ok=True)

    shutil.copytree(
        SKILL_SRC,
        OUT_DIR,
        ignore=shutil.ignore_patterns("__pycache__", "*.pyc", ".pytest_cache"),
    )
    shutil.copytree(
        CORE_SRC,
        OUT_DIR / "scripts" / "doc_intel_core",
        ignore=shutil.ignore_patterns("__pycache__", "*.pyc"),
    )
    if LICENSE_SRC.is_file():
        shutil.copy2(LICENSE_SRC, OUT_DIR / "LICENSE")

    if ZIP_PATH.exists():
        ZIP_PATH.unlink()
    if AGENSI_ZIP_PATH.exists():
        AGENSI_ZIP_PATH.unlink()

    with zipfile.ZipFile(ZIP_PATH, "w", zipfile.ZIP_DEFLATED) as zf:
        for file_path in sorted(OUT_DIR.rglob("*")):
            if file_path.is_file():
                zf.write(file_path, file_path.relative_to(DIST_DIR))

    with zipfile.ZipFile(AGENSI_ZIP_PATH, "w", zipfile.ZIP_DEFLATED) as zf:
        for file_path in sorted(OUT_DIR.rglob("*")):
            if file_path.is_file():
                rel = file_path.relative_to(OUT_DIR)
                zf.write(file_path, Path(AGENSI_ROOT) / rel)

    print(f"Built skill folder: {OUT_DIR}")
    print(f"Built skill zip:    {ZIP_PATH}")
    print(f"Built Agensi zip:   {AGENSI_ZIP_PATH}")


if __name__ == "__main__":
    build()
