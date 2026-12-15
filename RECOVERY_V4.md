# UI JOURNEY — FULL SOURCE RECOVERY V4.0
Native React Components, Typed State Architecture & Deep UI Reconstruction.

## Baseline and provenance
- V3 head: 910fc0518d293c3e10ab393aafd3ca9fe90b03bc; upstream 522a5a8; V3 run 49475460008 all jobs PASS.
- V3 evidence retained: 15 engine modules, 91 extracted declarations, 129 historical crosswalk entries, 534 resolved identifier call sites, 206 shared bindings, 166 variable declaration candidates, 104 lifecycle sites, 1297 reversible AST edits and 18 functional browser profiles.
- Git blob comparison V3 to V4 confirms unchanged 47 media files, production CSS, journey data and 27 historical recovery files (76 total).
- Architecture commit 80a8422327c916cd9a3d004083bc350cd7721b1d; staged acceptance commit d8cd12f448239f98387c6792f088cf2aee1c5e3b; evidence persistence commit f6e1d8963272d9959d81afed52d042f9ec000cbb.

## Implementation and ownership
Stage A introduces actual JSX components JourneyHeader, CanvasControls, JourneyViewport, Minimap, ThemeSwitch and InitialLoader. Stage B introduces GraphRenderer, ScreenNode, DecisionNode, TextNode, SVGConnections, BranchRegion, DetailViewer, DetailOutline and CommandPalette. React owns structural nodes and their removal; runtime owns delegated mutable leaves, CSS transforms, native dialog state, canvas bitmap, graph tracing and original image-layer retry logic. Structural graph updates synchronously render a separate React root; the shell uses an independent React root and portals for body overlays. Deferred mount avoids invoking synchronous rendering during an outer React commit. No React state per animation frame. No claim of React-exclusive ownership of every descendant or dynamic attribute.
Nine TypeScript interfaces define state snapshots, graph bridge, shell/overlay refs, surface and detail sequence. getSnapshot is implemented as an on-demand view, not a new store. Full internal typing remains PARTIAL; getSnapshot was not independently exercised by the browser suite. Existing physics and original data/CSS remain unchanged. The original imperative rendering path is retained as control and fallback.

## Measured acceptance
GitHub Actions 49476775392 staged + persist SUCCESS. Baseline control runs the V4 imperative fallback path (not a separate frozen V3 checkout); Stage A shell and Stage B full structural React are tested successively against live original. Each stage passed 8 existing tests, 4 modular tests, 2 V4 tests, production build, typecheck, legacy smoke and expanded functional comparisons. Total 42 test executions, 3 builds, 3 typechecks, 18 functional profiles, zero recorded pageerrors. Browser matrix: 2 viewports (1440x900,390x844) x 5 states (home, detail, branch, palette, dark) x 3 stages; 30 paired viewport screenshots (60 PNG captures).
| Stage | Exact pixel pairs | Zero pixels above RGB threshold 8 | Geometry equality | Normalized DOM equality |
|---|---:|---:|---:|---:|
| Baseline | 10/10 | 10/10 | 10/10 | 8/10 |
| A shell | 10/10 | 10/10 | 10/10 | 8/10 |
| B full | 9/10 | 10/10 | 10/10 | 2/10 |
Full mobile branch: 2 of 329160 pixels differ, 0.0006076072426783327%; no pixels differ by more than 8 RGB units; mean absolute RGB difference 0.0000060760724267833275. Nine remaining full-mode pairs exactly equal. Full stage vs baseline also 9/10 exact, 10/10 zero threshold-8 differences, 10/10 selected geometry equal, 2/10 normalized DOM equal. This is scoped screenshot parity only, not general Pixel Perfect. Normalized DOM excludes images and selected volatile attributes and is measured, not enforced as a blocking gate. Differences require diagnosis; no DOM parity claim. Reduced motion, CSS-pixel screenshots, fixed DPR=1, selected bounding boxes rounded to 0.01 CSS pixels. No full-page, real-device or normal-motion acceptance claim.
Functional smoke includes main graph, alias, detail navigation, Escape/query cleanup, first branch expand/collapse, palette, zoom label, theme/persistence and minimap presence. Fit invoked without final geometry assertion. All 15 components implemented and stage-level accepted; individual exhaustive component testing not performed.
Artifact with PNG and raw DOM/geometry snapshots: https://github.com/amediateam/web_design_04/actions/runs/49476775392/artifacts/16848783349 (retention 7 days). Persistent JSON matrices in recovery/v4/.

## Remaining HOLD
- normalized DOM mismatch diagnosis (8/10 full profiles), exact mobile branch screenshot difference;
- normal-motion physics, touch pinch, all branches/screens, accessibility and real devices;
- lifecycle stress for repeated mount/unmount, portal cleanup, pending image decode/animation, native listeners and memory retention;
- fully typed internal state, fully declarative dynamic leaves, runtime snapshot independent contract tests;
- performance/hydration cost and final release.
Do not run the V3 generator over V4 runtime: it is a historical migration generator, not V4 source-of-truth. No public deployment.
