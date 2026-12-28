# Contributing to DocGrounded

Thank you for your interest in contributing to DocGrounded!

## Developer Certificate of Origin (DCO)
All contributions require a DCO sign-off on every commit. Add `-s` when committing:

```bash
git commit -s -m "Your commit message"
```

This adds a `Signed-off-by: Your Name <you@example.com>` line certifying you have the right to submit the work under the Apache-2.0 license (see <https://developercertificate.org/>).

## Development Checks
1. Backend tests & lint: `make test` and `make lint`
2. Frontend build: `cd frontend && npm run build`
3. Agent Skill build & tests: `python scripts/build_skill.py && pytest dist/doc-intelligence/tests/`
