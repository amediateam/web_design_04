# UI JOURNEY — FULL SOURCE RECOVERY V6.0
Lifecycle, State Architecture & Memory Hardening.

Baseline V5 a03077442b8cc0239a1289219f56fb72180821d3; frozen V3 910fc0518d293c3e10ab393aafd3ca9fe90b03bc; upstream 522a5a8. V5 runs 49478451695 and 49479156982 accepted. Independent V3 and V5 builds (V5 has copied test-only harness; runtime untouched). 48 public files, 53 historical files, 9 physics/gesture/navigation modules and 26 of 33 previous application files unchanged by Git blob SHA. Seven previous production source files modified; test-only probe route gated by RECOVERY_V6_HARNESS=1, standard off-mode 404 not independently tested. No public deployment.

## Implementation
32 stable listener sites now lifetime-signal bound. Abort before dialog close, idempotent destroy, theme sequence invalidation, cache entry identity and late bitmap close, aborted fallback idle task cancellation, observer guards, clipboard abort guard, owned WAAPI cancellation, controller post-destroy mutation guard, guaranteed surface dispose, refresh cached radius after decoded geometry. Native image decode itself cannot be forcibly cancelled. Four typed public controller options added; 206 internal bindings not fully typed. Original math preserved. No global animation cancellation.

## CI history and scope
49480901166 FAILED at lifecycle harness: modal blocked external Unmount click. Build/unit stages passed. Corrected test to invoke intentional teardown programmatically.
49481194920: independent builds, 27 unit tests, typecheck, 24 production mount/unmount cycles, six CDP snapshots, functional smoke, full post-fix normal-motion, static DOM/pixels and focused radius/pinch all passed their scripted conditions. Development StrictMode timed out before mount (hydration readiness not awaited); entire audit job FAILED, original persist skipped. Artifact 16851258359 downloaded and SHA256 independently verified: 866d3032feb709a6c50f51c8d7b8c4fa14767bf1111a20793ccb1b23a4b61d48. No false all-green claim.
49482079696: test-only hydration readiness signal and focused development replay passed, 3 cycles, 6 setups and 6 cleanups, 0 overlays, 0 pageerrors. Cross-run persistence SUCCESS; evidence commit 2d3823da6e4438a3148e0d1b151e3b894d994a15. No full combined workflow rerun after harness-only fix. Production runtime unchanged since measured 972c48ea9b7fb86073bbb22cfeed1096568ec56f. Strict artifact 16851962973.

## Memory
Frozen V5 heap used 2841324 → 5001716 → 5270612 bytes; V6 2836064 → 5014776 → 5290000. Growth +2429288 vs +2453936 bytes (+24648 candidate). DOM 51→54→54 and listeners 314→473→473 both. 12 cycles each; no attached host or portals at GC checkpoints, zero pageerrors. Candidate 24/24 observer disconnect and 25/25 bitmap close (V5 24/24 and 30/30); no live unclosed recorded. No marker owner found in 6 heaps; marker positive control not run. Four raw snapshots at 6/12 have one detached node each: probe-exercise HTMLButtonElement held by DevTools InjectedScript._markedElements Set, confirmed shortest strong path. No universal leak-free claim: instrumented WeakRef metadata grows, cold module/React warmup confounds, one matched run only. Overall memory reduction, handle-free repeated control, dominator analysis HOLD.

## Radius & visual / motion
Controlled 400ms delay reproduces 0.4px stale cached radius on original and frozen V3. Candidate after decode equals 68.8 desktop/63.6 mobile in 4/4 focused profiles, including no-delay. Scoped fix confirmed. 24 normalized DOM pairs: 22 exact (candidate 12/12; V3 10/12); 24 screenshot pairs: 23 exact (candidate 11/12; V3 12/12), only 2 mobile branch pixels differ by one RGB unit. Normal-motion 87 rows, 81 PASS / 6 historical HOLD, 4463 frames, 273 input events, 120 WAAPI calls; mobile minimap hidden per original CSS and initial center pinch remains historical HOLD. Focused trusted two-contact pinch passed in all three versions with ratio 1.9999973934439905 and final (-171,56,0.153459). Exact pixel parity, exact inertia trajectories, real-device gestures and exhaustive lifecycle/typed-state remain HOLD. Full post-fix static/normal comparison was performed before test-harness-only strict correction.

## Evidence
- Main artifact (6 heap snapshots, raw traces and PNGs): https://github.com/amediateam/web_design_04/actions/runs/49481194920/artifacts/16851258359
- Strict artifact: https://github.com/amediateam/web_design_04/actions/runs/49482079696/artifacts/16851962973
- Persistent registries in recovery/v6/. No public deployment.
