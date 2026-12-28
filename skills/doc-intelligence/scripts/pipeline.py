#!/usr/bin/env python3
"""DocGrounded standalone CLI for the doc-intelligence Agent Skill."""

import argparse
import importlib.util
import json
import mimetypes
import os
import sys
from pathlib import Path
from typing import Any, Dict

_SCRIPT_DIR = Path(__file__).resolve().parent
_LOCAL_CORE = _SCRIPT_DIR / "doc_intel_core"
_REPO_PACKAGES = _SCRIPT_DIR.parent.parent.parent / "packages"

if _LOCAL_CORE.is_dir():
    sys.path.insert(0, str(_SCRIPT_DIR))
elif _REPO_PACKAGES.is_dir():
    sys.path.insert(0, str(_REPO_PACKAGES))

from doc_intel_core.classify import classify_text
from doc_intel_core.confidence import compute_confidence
from doc_intel_core.extract import extract_fields_offline, mask_sensitive_numbers
from doc_intel_core.ocr import extract_text_from_bytes, resolve_tesseract_cmd
from doc_intel_core.schemas import SCHEMA_VERSION, get_schema, normalize_doc_type
from doc_intel_core.validate import validate_extraction

EXIT_COMPLETED = 0
EXIT_FAILURE = 1
EXIT_USAGE = 2
EXIT_REVIEW_NEEDED = 3


def _guess_mime(path: Path) -> str:
    ext = path.suffix.lower()
    if ext == ".pdf":
        return "application/pdf"
    if ext == ".png":
        return "image/png"
    if ext in (".jpg", ".jpeg"):
        return "image/jpeg"
    if ext in (".tif", ".tiff"):
        return "image/tiff"
    if ext == ".txt":
        return "text/plain"
    guessed, _ = mimetypes.guess_type(str(path))
    return guessed or "application/octet-stream"


def _emit(payload: Dict[str, Any], exit_code: int) -> int:
    sys.stdout.write(json.dumps(payload, indent=2) + "\n")
    return exit_code


def cmd_doctor() -> int:
    py_ok = sys.version_info >= (3, 11)
    pkgs = ["pypdf", "pypdfium2", "pytesseract", "PIL"]
    pkg_status = {p: importlib.util.find_spec(p) is not None for p in pkgs}
    missing_pkgs = [p for p, ok in pkg_status.items() if not ok]
    tesseract_cmd = resolve_tesseract_cmd()
    all_ok = py_ok and not missing_pkgs and tesseract_cmd is not None

    payload = {
        "schema_version": SCHEMA_VERSION,
        "python_version": f"{sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}",
        "python_ok": py_ok,
        "packages": pkg_status,
        "missing_packages": missing_pkgs,
        "tesseract_cmd": tesseract_cmd,
        "status": "completed" if all_ok else "failed",
    }
    if not all_ok:
        print("Doctor check found missing dependencies.", file=sys.stderr)
        if not py_ok:
            print(
                f"  - Python >= 3.11 required (found {payload['python_version']})",
                file=sys.stderr,
            )
        for pkg in missing_pkgs:
            pip_name = "pillow" if pkg == "PIL" else pkg
            print(f"  - Missing Python package: {pkg} (pip install {pip_name})", file=sys.stderr)
        if tesseract_cmd is None:
            print(
                "  - Missing Tesseract OCR binary (install tesseract-ocr or set TESSERACT_CMD)",
                file=sys.stderr,
            )
    return _emit(payload, EXIT_COMPLETED if all_ok else EXIT_FAILURE)


def cmd_prepare(input_path: Path, out_dir: Path) -> int:
    if not input_path.is_file():
        print(f"Input file not found: {input_path}", file=sys.stderr)
        return _emit({"error": f"Input file not found: {input_path}"}, EXIT_FAILURE)

    out_dir.mkdir(parents=True, exist_ok=True)
    mime_type = _guess_mime(input_path)
    data = input_path.read_bytes()

    try:
        ocr_res = extract_text_from_bytes(
            data, mime_type=mime_type, filename=input_path.name
        )
    except Exception as exc:
        print(f"OCR/prepare failed: {exc}", file=sys.stderr)
        return _emit({"error": str(exc)}, EXIT_FAILURE)

    doc_type = classify_text(ocr_res["text"], input_path.name)
    prepared = {
        "schema_version": SCHEMA_VERSION,
        "filename": input_path.name,
        "mime_type": mime_type,
        "document_type": doc_type,
        "schema": get_schema(doc_type),
        "text": mask_sensitive_numbers(ocr_res["text"]),
        "pages": mask_sensitive_numbers(ocr_res["pages"]),
        "ocr_quality": ocr_res["ocr_quality"],
        "engine": ocr_res["engine"],
    }
    prepared_file = out_dir / "prepared.json"
    prepared_file.write_text(json.dumps(prepared, indent=2), encoding="utf-8")

    return _emit(
        {
            "schema_version": SCHEMA_VERSION,
            "prepared_path": str(prepared_file),
            "document_type": doc_type,
            "ocr_quality": ocr_res["ocr_quality"],
            "engine": ocr_res["engine"],
            "status": "completed",
        },
        EXIT_COMPLETED,
    )


def _format_output(
    doc_type: str,
    extraction: Dict[str, Any],
    validation: Dict[str, Any],
    score: float,
    rationale: str,
    status: str,
    engine: str,
) -> Dict[str, Any]:
    extracted_data: Dict[str, Any] = {}
    field_citations: Dict[str, Any] = {}
    for k, entry in extraction.items():
        if isinstance(entry, dict):
            extracted_data[k] = mask_sensitive_numbers(entry.get("value"))
            field_citations[k] = {
                "quote": mask_sensitive_numbers(entry.get("quote")),
                "page": entry.get("page"),
            }
        else:
            extracted_data[k] = mask_sensitive_numbers(entry)
            field_citations[k] = {"quote": None, "page": None}

    return {
        "schema_version": SCHEMA_VERSION,
        "document_type": doc_type,
        "status": status,
        "extracted_data": extracted_data,
        "field_citations": field_citations,
        "validation_results": validation,
        "confidence_score": score,
        "confidence_rationale": rationale,
        "engine": engine,
    }


def cmd_validate(prepared_path: Path, extraction_path: Path) -> int:
    if not prepared_path.is_file() or not extraction_path.is_file():
        print("Prepared or extraction JSON file missing.", file=sys.stderr)
        return _emit(
            {"error": "Prepared or extraction JSON file missing."}, EXIT_FAILURE
        )

    prepared = json.loads(prepared_path.read_text(encoding="utf-8"))
    extraction = json.loads(extraction_path.read_text(encoding="utf-8"))

    doc_type = normalize_doc_type(prepared.get("document_type"))
    text = prepared.get("text", "")
    ocr_quality = float(prepared.get("ocr_quality", 1.0))
    engine = str(prepared.get("engine", "unknown"))

    validation = validate_extraction(text, doc_type, extraction)
    score, rationale, status = compute_confidence(
        doc_type, validation, extraction, ocr_quality=ocr_quality
    )
    payload = _format_output(
        doc_type, extraction, validation, score, rationale, status, engine
    )
    return _emit(
        payload, EXIT_COMPLETED if status == "completed" else EXIT_REVIEW_NEEDED
    )


def cmd_run_offline(input_path: Path) -> int:
    if not input_path.is_file():
        print(f"Input file not found: {input_path}", file=sys.stderr)
        return _emit({"error": f"Input file not found: {input_path}"}, EXIT_FAILURE)

    mime_type = _guess_mime(input_path)
    data = input_path.read_bytes()
    try:
        ocr_res = extract_text_from_bytes(
            data, mime_type=mime_type, filename=input_path.name
        )
    except Exception as exc:
        print(f"Offline pipeline failed: {exc}", file=sys.stderr)
        return _emit({"error": str(exc)}, EXIT_FAILURE)

    doc_type = classify_text(ocr_res["text"], input_path.name)
    extraction = extract_fields_offline(
        ocr_res["text"], ocr_res["pages"], doc_type
    )
    validation = validate_extraction(ocr_res["text"], doc_type, extraction)
    score, rationale, status = compute_confidence(
        doc_type, validation, extraction, ocr_quality=ocr_res["ocr_quality"]
    )
    payload = _format_output(
        doc_type,
        extraction,
        validation,
        score,
        rationale,
        status,
        f"{ocr_res['engine']}+offline",
    )
    return _emit(
        payload, EXIT_COMPLETED if status == "completed" else EXIT_REVIEW_NEEDED
    )


def main() -> int:
    parser = argparse.ArgumentParser(prog="pipeline.py")
    sub = parser.add_subparsers(dest="command", required=True)

    sub.add_parser("doctor", help="Check Python, packages, and Tesseract")

    p_prep = sub.add_parser("prepare", help="OCR and classify document")
    p_prep.add_argument("--input", required=True, type=Path)
    p_prep.add_argument("--out", required=True, type=Path)

    p_val = sub.add_parser("validate", help="Validate extracted JSON")
    p_val.add_argument("--prepared", required=True, type=Path)
    p_val.add_argument("--extraction", required=True, type=Path)

    p_run = sub.add_parser("run", help="Run full pipeline")
    p_run.add_argument("--mode", choices=["offline"], required=True)
    p_run.add_argument("--input", required=True, type=Path)

    try:
        args = parser.parse_args()
    except SystemExit as exc:
        return EXIT_USAGE if exc.code != 0 else EXIT_COMPLETED

    if args.command == "doctor":
        return cmd_doctor()
    if args.command == "prepare":
        return cmd_prepare(args.input, args.out)
    if args.command == "validate":
        return cmd_validate(args.prepared, args.extraction)
    if args.command == "run":
        return cmd_run_offline(args.input)
    return EXIT_USAGE


if __name__ == "__main__":
    sys.exit(main())
