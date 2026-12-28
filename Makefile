.PHONY: test lint build-skill test-skill

test:
	cd backend && .venv/bin/python -m pytest app/tests/ -v

lint:
	cd backend && .venv/bin/ruff check app ../packages/doc_intel_core
	cd backend && .venv/bin/mypy ../packages/doc_intel_core --ignore-missing-imports

build-skill:
	python3 scripts/build_skill.py

test-skill: build-skill
	cd backend && .venv/bin/python -m pytest ../dist/doc-intelligence/tests/ -v
