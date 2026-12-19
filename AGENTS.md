# Nodics Experience Workspace Agent Contract

`nodics.exp` is the Nodics frontend workspace and orchestration repository. It
helps discover, fetch, inspect, and verify Nodics-owned frontend applications
and shared frontend packages, but it does not own their source code.

## AI tool GitHub entry path

A user may start from Codex, Claude Code, GitHub Copilot, or another
repository-aware AI coding tool by providing this GitHub repository URL. The
user does not need to run `nodics.installer` first for repository work.

When started from this repository URL, the AI tool must:

1. read this root `AGENTS.md`;
2. read root `README.md`;
3. inspect `apps.json` before changing frontend catalogue or workspace tools;
4. descend into `nodics.axis/AGENTS.md`, `nodics.nexus/AGENTS.md`, the selected
   `nodics.agora.*` app `AGENTS.md`, or the owning child application
   README/AGENTS file before app source changes;
5. use the selected application's own commands in a prepared checkout.
   Reserve Installer for requested setup, repair or an explicit workspace
   operation. The backend starts without this workspace.
6. never commit child application source as `nodics.exp` workspace tools.

## Ownership

- Apply the framework nSetup mandatory default ownership gate at the consumer
  boundary. Frontend projects own browser presentation and public deployment
  inputs, not backend publication providers, permissions or business policy.
  Keep sample site/store selections explicit and separate from reusable client
  mechanics. Never move browser configuration into a backend catch-all or infer
  backend authority from a frontend flag.

- `nodics.exp` owns `apps.json`, workspace-level list/status/fetch/verify
  tools, and shared frontend workspace guidance.
- Child frontend applications own their own source
  code, tests, package metadata and release behavior. Frontend contributor
  guidance belongs in root or capability-near READMEs, not a separate `docs/`
  tree. Detailed product/business documentation remains backend-owned.
- Domain storefront templates must be self-contained: renderer contracts used
  by the template live inside the owning storefront repository so a customer or
  partner can clone one selected domain app without an extra shared UI repo.
- Backend APIs, generated contracts, CMS records, product/catalogue data,
  importable data, secrets, tenancy, and business authority remain outside this
  repository.

## Change rules

- Change `apps.json` only when registering or correcting a Nodics-owned
  frontend application catalogue entry.
- Change `workspace-tools/` only for workspace orchestration behavior.
- Change child app source inside the child repository context and follow that
  repository's nearest `AGENTS.md`.
- Do not make a runnable domain storefront require a manual local shared UI
  source checkout.
- Keep customer-local generated projects out of this repository unless the user
  explicitly asks for reusable template/source changes.

## Verification

- Run `npm test` after changing workspace catalogue or workspace tool behavior.
- If a change only updates guidance, inspect the changed markdown and confirm
  repository ownership boundaries are still clear.

## Change and promotion checks

Apply the eight Nodics verification principles to human and AI changes.
Trace owners and consumers first. Change affected code, configuration readers,
fixtures, tests and docs together. Review dependency APIs, clean installation
and production advisories. Use this repository's workflow commands locally.
Install the nTooling pre-push check from a trusted Framework root with
`npm run release:check -- --install-hook --repository=/absolute/path/to/checkout`.
Fix failures at the owner. Never bypass a hook, suppress an audit, loosen a
permission or weaken a test. Check scheduled dependency reports where applicable.
Push development first. Only fast-forward master separately to the exact current
remote development commit after its GitHub push matrix succeeds. Record scope,
checks and gaps. Missing evidence blocks promotion.
