# CHRONOSPHERE

`node chronosphere.mjs --self-test` verifies event sequencing and the SHA-256 chain. Import `Chronosphere` to append typed events, call `verify()` to audit the in-memory chain, and `persist(path)` to append JSONL records. `Chronosphere.read(path)` reloads and verifies a saved ledger.

## Runtime requirements

- Node.js 20 or newer
- No third-party runtime dependencies

## Scope and safety

This repository starts with a small executable baseline. Integrations must be added behind explicit interfaces, validated inputs, least-privilege credentials, and reproducible tests. No secrets belong in source control.
