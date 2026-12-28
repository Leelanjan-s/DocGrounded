# Agent Skill Test Results (`docs/SKILL_TESTS.md`)

Date: 2026-12-28

## Standalone Skill Validation
- **Build (`python3 scripts/build_skill.py`)**: Passed (`dist/doc-intelligence/` and `dist/doc-intelligence.zip`).
- **Standalone pytest (`/tmp/standalone_skill_test/tests/test_pipeline.py`)**: **8 passed** (0 failed).
- **`skills-ref validate`**: Not run (`skills-ref` CLI not installed in this environment).

## Agent Compatibility Matrix
| Agent | Skill Folder | Status | Notes |
|---|---|---|---|
| Antigravity | `.agents/skills/doc-intelligence/` | Tested (CLI & fixtures) | 8/8 standalone CLI tests passed (`doctor`, `prepare`, `validate`, `run --mode offline`, missing field, unsupported type, prompt injection, path with spaces). Note: `tesseract` binary is not installed on this machine, so live image/scanned-PDF OCR cases were not run. |
| Claude Code | `.claude/skills/doc-intelligence/` | Untested | Owner to test in Claude Code. |
| Codex CLI | See current Codex docs | Untested | Owner to test in Codex CLI. |
| Cursor | See current Cursor docs | Untested | Owner to test in Cursor. |
