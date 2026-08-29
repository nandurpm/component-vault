# Src

## Purpose

Contains the production implementation of Electronics Component Vault: command handling, domain rules, storage, reports, and local serving as applicable.

## Contents

- `cli.mjs` — Implements Electronics Component Vault's command-line interface and coordinates validation, persistence, report generation, and local serving.
- `model.mjs` — Defines Electronics Component Vault's domain model, validation rules, calculations, and aggregation helpers.
- `render.mjs` — Generates and serves Electronics Component Vault's demonstration report through a deployment-friendly HTTP host.
- `report.mjs` — Builds Electronics Component Vault's self-contained report artifacts and browser-side interactions from validated data.
- `store.mjs` — Loads, validates, and persists Electronics Component Vault records in local JSON or SQLite storage.

## Responsibilities

Production behavior belongs here. Generated reports, user data, and repository documentation should remain outside this folder.

## Important Notes

- This folder is part of **Electronics Component Vault** and should be kept consistent with the commands and architecture documented in the root README.
- Paths and file roles listed above reflect the current repository implementation.

