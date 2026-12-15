# UI Journey — Next.js recovery

Source: https://ui-journey.bymona.dev/

Recovered upstream JS and CSS from BIAsia/ui-journey-review, commit 522a5a8006d6dcfe9707a9bf5523d845c16cbc79. The original files reproduce both production SHA-256 digests. MIT attribution in LICENSE.upstream; Mona Sans SIL OFL in LICENSE.mona-sans.

## Local development

```sh
npm ci
npm run dev
```

Production: `npm run build` then `npm start`. Tests: `npm test`, `npm run typecheck`. Browser comparison: start production locally on port 3000, install Google Chrome, and run `npm run test:browser`.

Next.js App Router hosts the recovered runtime through a React component with lifecycle cleanup. Original data, images and CSS are local. No proxy to the original website, no invented backend. Three independent functions extracted; the remaining coupled runtime is preserved in a single module for behavioral fidelity. Full React decomposition and pixel parity remain HOLD.

Evidence: RECOVERY_V1.md, RECOVERY_V2.md, recovery/v2/*.json, recovery/upstream/PROVENANCE.md. CI run 49474571514 passed build, persistence and browser smoke. No public deployment.

## V3 modular runtime
15 subsystem factories extracted with scope-aware AST transformation; typed React lifecycle hook. Run `node scripts/modularize-runtime.mjs full` to regenerate from frozen V2 coordinator. V3 staged CI 49475460008 passed. See RECOVERY_V3.md and recovery/v3/functional-parity-matrix.json. Full JSX conversion and pixel parity remain HOLD.

## V4 React UI
Native React structural shell, graph and portal overlays with typed runtime ownership contracts. Default full mode; NEXT_PUBLIC_RECOVERY_STAGE=shell or baseline selects comparison controls at build time. V4 CI 49476775392 passed; see RECOVERY_V4.md and recovery/v4/visual-parity-matrix.json. Full DOM equality and complete lifecycle/typed-state acceptance remain HOLD. The V3 generator is historical and must not overwrite V4 runtime.

## V5 runtime diagnostics
Independent frozen V3 checkout, normal-motion trace comparison, deterministic physics tests, DOM/pixel diagnosis and focused CDP touch/radius probe. CI runs 49478451695 and 49479156982 passed. Initial palette hidden literal fixed; physics and CSS unchanged. See RECOVERY_V5.md and recovery/v5/acceptance-gates.json for scoped PASS and remaining HOLD.

## V6 lifecycle hardening
Scoped teardown, late cache/bitmap ownership and decoded radius fixes. 24 production cycles, six CDP snapshots, 3 StrictMode cycles. Main measured stages in 49481194920 passed; strict harness timed out, then focused 49482079696 and cross-run persistence passed. See RECOVERY_V6.md. Overall memory and full release acceptance remain HOLD. Test-only recovery-v6-probe requires RECOVERY_V6_HARNESS=1.
