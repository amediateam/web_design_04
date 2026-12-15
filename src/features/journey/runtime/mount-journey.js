import { create_syncViewportMetrics, create_cameraBounds, create_commitCamera, create_stopMotion, create_scheduleFrame, create_onFrame, create_stepMotion, create_isOutOfBounds, create_settleBoundsIfNeeded, create_startInertia, create_flyTo, create_springPanBy, create_zoomAroundSpring, create_zoomAroundImmediate, create_scheduleWheelSettle, create_targetScaleForStep, create_fitMetrics, create_fitCanvas, create_focusBounds } from "./modules/camera-engine.js";
import { create_rubberBand, create_unrubberBand, create_applyRubber, create_invertRubber } from "./modules/spring-physics.js";
import { create_createLayerImage, create_markBindingFailed, create_restoreBindingLayers, create_switchBindingToTheme, create_themeSwitch, create_applyTheme, create_skipActiveThemeTransition, create_animateThemeIcon, create_setTheme } from "./modules/theme-engine.js";
import { create_finishInitialLoader, create_trackInitialLoad } from "./modules/loader-engine.js";
import { create_maxWheelIndex, create_renderWheel, create_stopWheelMotion, create_scheduleWheelFrame, create_syncDetailToWheelIndex, create_springWheelTo, create_stepWheel, create_scrubWheelBy } from "./modules/detail-wheel.js";
import { create_clearFlipGhost, create_animateDetailOpen, create_animateDetailClose } from "./modules/detail-motion.js";
import { create_updateMinimapVisibility, create_drawMinimap, create_panToMinimapPoint } from "./modules/minimap.js";
import { create_paletteEntries, create_renderPalette, create_updatePaletteSelection, create_openPalette, create_closePalette, create_executePaletteItem } from "./modules/command-palette.js";
import { create_isNodeInViewport, create_distanceToViewportCenter, create_retainDecoded, create_warmUrlToCache, create_warmBindingStandby, create_prefetchDetailNeighbors, create_runPostTask, create_cancelWarmup, create_scheduleOppositeThemeWarmup, create_startOppositeThemeWarmup, create_escalateOppositeThemeWarmup } from "./modules/image-cache.js";
import { create_rebuildView, create_toggleBranch, create_branchButton } from "./modules/branch-engine.js";
import { create_openScreen, create_closeDetail, create_finishDetail, create_showDetail, create_switchDetail, create_cancelDetailPan, create_resetDetailZoom, create_zoomDetail } from "./modules/detail-viewer.js";
import { create_render, create_setTracedNode } from "./modules/graph-renderer.js";
import { create_settleHistory, create_resolveNode, create_locateNode, create_applyLocation } from "./modules/navigation.js";
import { create_recordSample, create_computeReleaseVelocity, create_releasePointer, create_cancelGesture, create_beginSingleDrag, create_beginPinch, create_normalizeWheelDelta, create_zoomTarget } from "./modules/gesture-engine.js";
import { create_destroy } from "./modules/lifecycle.js";
// Recovered from hash-matched readable upstream 522a5a8; MIT (BIAsia). See LICENSE.upstream.
import { stepSpring } from "./spring.js";
import { fuzzyScore } from "./search.js";
import { connectorPath } from "./connectors.js";
export function mountJourney(root, data, options = {}) {
  // One per mount; lazy accessors preserve TDZ and mutable binding identity.
  const __journeyScope = {
    get ac() { return ac; },
    get activeGhost() { return activeGhost; },
    set activeGhost(value) { activeGhost = value; },
    get activeThemeTransition() { return activeThemeTransition; },
    set activeThemeTransition(value) { activeThemeTransition = value; },
    get animateDetailClose() { return animateDetailClose; },
    get animateDetailOpen() { return animateDetailOpen; },
    get animateThemeIcon() { return animateThemeIcon; },
    get announcement() { return announcement; },
    get applyTheme() { return applyTheme; },
    get awaitingPop() { return awaitingPop; },
    set awaitingPop(value) { awaitingPop = value; },
    get bar() { return bar; },
    get BOUND_OMEGA() { return BOUND_OMEGA; },
    get branchButton() { return branchButton; },
    get branchRegionRects() { return branchRegionRects; },
    get cam() { return cam; },
    get cameraBounds() { return cameraBounds; },
    get cancelDetailPan() { return cancelDetailPan; },
    get cancelGesture() { return cancelGesture; },
    get cancelWarmup() { return cancelWarmup; },
    get canvas() { return canvas; },
    get caption() { return caption; },
    get clamp() { return clamp; },
    get clearFlipGhost() { return clearFlipGhost; },
    get closeDetail() { return closeDetail; },
    get closePalette() { return closePalette; },
    get commitCamera() { return commitCamera; },
    get connectorPath() { return connectorPath; },
    get createLayerImage() { return createLayerImage; },
    get data() { return data; },
    set data(value) { data = value; },
    get DECEL() { return DECEL; },
    get decodedCache() { return decodedCache; },
    get decodeImage() { return decodeImage; },
    get detail() { return detail; },
    get detailFlipActive() { return detailFlipActive; },
    set detailFlipActive(value) { detailFlipActive = value; },
    get detailPan() { return detailPan; },
    set detailPan(value) { detailPan = value; },
    get detailURL() { return detailURL; },
    get detailVeil() { return detailVeil; },
    get detailWidth() { return detailWidth; },
    set detailWidth(value) { detailWidth = value; },
    get detailZoom() { return detailZoom; },
    set detailZoom(value) { detailZoom = value; },
    get dialog() { return dialog; },
    get dialogActions() { return dialogActions; },
    get dialogStatus() { return dialogStatus; },
    get dialogTitle() { return dialogTitle; },
    get distanceToViewportCenter() { return distanceToViewportCenter; },
    get drag() { return drag; },
    set drag(value) { drag = value; },
    get drawMinimap() { return drawMinimap; },
    get EASE_OUT() { return EASE_OUT; },
    get escalateOppositeThemeWarmup() { return escalateOppositeThemeWarmup; },
    get executePaletteItem() { return executePaletteItem; },
    get expanded() { return expanded; },
    get finishDetail() { return finishDetail; },
    get finishInitialLoader() { return finishInitialLoader; },
    get fitCanvas() { return fitCanvas; },
    get fitMetrics() { return fitMetrics; },
    get fitting() { return fitting; },
    set fitting(value) { fitting = value; },
    get FLING_MIN_SPEED() { return FLING_MIN_SPEED; },
    get FLY_RHO() { return FLY_RHO; },
    get flyTo() { return flyTo; },
    get focusBounds() { return focusBounds; },
    get freshlyExpandedBranch() { return freshlyExpandedBranch; },
    set freshlyExpandedBranch(value) { freshlyExpandedBranch = value; },
    get fullImage() { return fullImage; },
    get fuzzyScore() { return fuzzyScore; },
    get getActiveElement() { return getActiveElement; },
    get icon() { return icon; },
    get imageBindings() { return imageBindings; },
    get imageFrame() { return imageFrame; },
    get initialLoadCapTimer() { return initialLoadCapTimer; },
    set initialLoadCapTimer(value) { initialLoadCapTimer = value; },
    get initialLoadSettled() { return initialLoadSettled; },
    set initialLoadSettled(value) { initialLoadSettled = value; },
    get installButton() { return installButton; },
    get invertRubber() { return invertRubber; },
    get isNodeInViewport() { return isNodeInViewport; },
    get isOutOfBounds() { return isOutOfBounds; },
    get lastDetailRect() { return lastDetailRect; },
    set lastDetailRect(value) { lastDetailRect = value; },
    get lastZoomInDisabled() { return lastZoomInDisabled; },
    set lastZoomInDisabled(value) { lastZoomInDisabled = value; },
    get lastZoomOutDisabled() { return lastZoomOutDisabled; },
    set lastZoomOutDisabled(value) { lastZoomOutDisabled = value; },
    get lastZoomText() { return lastZoomText; },
    set lastZoomText(value) { lastZoomText = value; },
    get LN_DECEL() { return LN_DECEL; },
    get LN_WHEEL_DECEL() { return LN_WHEEL_DECEL; },
    get loaderEl() { return loaderEl; },
    get loaderProgress() { return loaderProgress; },
    get locatedID() { return locatedID; },
    set locatedID(value) { locatedID = value; },
    get locateNode() { return locateNode; },
    get make() { return make; },
    get markBindingFailed() { return markBindingFailed; },
    get MAX_DECODE_CACHE() { return MAX_DECODE_CACHE; },
    get MAX_FLING_SPEED() { return MAX_FLING_SPEED; },
    get MAX_SCALE() { return MAX_SCALE; },
    get maxWheelIndex() { return maxWheelIndex; },
    get MIN_SCALE() { return MIN_SCALE; },
    get minimap() { return minimap; },
    get minimapCanvas() { return minimapCanvas; },
    get minimapCtx() { return minimapCtx; },
    get minimapGeom() { return minimapGeom; },
    set minimapGeom(value) { minimapGeom = value; },
    get minimapUserHidden() { return minimapUserHidden; },
    set minimapUserHidden(value) { minimapUserHidden = value; },
    get motion() { return motion; },
    set motion(value) { motion = value; },
    get next() { return next; },
    get nodeEls() { return nodeEls; },
    get observers() { return observers; },
    get onFrame() { return onFrame; },
    get openScreen() { return openScreen; },
    get options() { return options; },
    set options(value) { options = value; },
    get outline() { return outline; },
    get outlineItems() { return outlineItems; },
    get overlayHost() { return overlayHost; },
    get page() { return page; },
    get paletteCard() { return paletteCard; },
    get paletteEntries() { return paletteEntries; },
    get paletteIndex() { return paletteIndex; },
    set paletteIndex(value) { paletteIndex = value; },
    get paletteInput() { return paletteInput; },
    get paletteList() { return paletteList; },
    get paletteMatches() { return paletteMatches; },
    set paletteMatches(value) { paletteMatches = value; },
    get paletteOpen() { return paletteOpen; },
    set paletteOpen(value) { paletteOpen = value; },
    get paletteOverlay() { return paletteOverlay; },
    get paletteReturnFocus() { return paletteReturnFocus; },
    set paletteReturnFocus(value) { paletteReturnFocus = value; },
    get PAN_OMEGA() { return PAN_OMEGA; },
    get persistTheme() { return persistTheme; },
    get pinch() { return pinch; },
    set pinch(value) { pinch = value; },
    get platformFor() { return platformFor; },
    get pointers() { return pointers; },
    get prefetchDetailNeighbors() { return prefetchDetailNeighbors; },
    get previous() { return previous; },
    get queuedOpen() { return queuedOpen; },
    set queuedOpen(value) { queuedOpen = value; },
    get rafId() { return rafId; },
    set rafId(value) { rafId = value; },
    get rebuildView() { return rebuildView; },
    get reducedMotion() { return reducedMotion; },
    get releasePointer() { return releasePointer; },
    get render() { return render; },
    get renderPalette() { return renderPalette; },
    get renderWheel() { return renderWheel; },
    get resetDetailZoom() { return resetDetailZoom; },
    get resolveNode() { return resolveNode; },
    get restoreBindingLayers() { return restoreBindingLayers; },
    get retainDecoded() { return retainDecoded; },
    get returnViews() { return returnViews; },
    get root() { return root; },
    set root(value) { root = value; },
    get RUBBER_COEFF() { return RUBBER_COEFF; },
    get rubberBand() { return rubberBand; },
    get runPostTask() { return runPostTask; },
    get samples() { return samples; },
    set samples(value) { samples = value; },
    get scheduleFrame() { return scheduleFrame; },
    get scheduleOppositeThemeWarmup() { return scheduleOppositeThemeWarmup; },
    get scheduleWheelFrame() { return scheduleWheelFrame; },
    get scheduleWheelSettle() { return scheduleWheelSettle; },
    get sequence() { return sequence; },
    get setLqip() { return setLqip; },
    get setTheme() { return setTheme; },
    get settleBoundsIfNeeded() { return settleBoundsIfNeeded; },
    get settleHistory() { return settleHistory; },
    get settleTimer() { return settleTimer; },
    set settleTimer(value) { settleTimer = value; },
    get showDetail() { return showDetail; },
    get signal() { return signal; },
    get skipActiveThemeTransition() { return skipActiveThemeTransition; },
    get SPRING_SNAPPY() { return SPRING_SNAPPY; },
    get springWheelTo() { return springWheelTo; },
    get standalone() { return standalone; },
    get startOppositeThemeWarmup() { return startOppositeThemeWarmup; },
    get stepMotion() { return stepMotion; },
    get stepSpring() { return stepSpring; },
    get stepWheel() { return stepWheel; },
    get stopMotion() { return stopMotion; },
    get stopWheelMotion() { return stopWheelMotion; },
    get svg() { return svg; },
    get switchBindingToTheme() { return switchBindingToTheme; },
    get switchDetail() { return switchDetail; },
    get syncDetailToWheelIndex() { return syncDetailToWheelIndex; },
    get syncUrl() { return syncUrl; },
    get syncViewportMetrics() { return syncViewportMetrics; },
    get theme() { return theme; },
    set theme(value) { theme = value; },
    get themeButtons() { return themeButtons; },
    get themeHost() { return themeHost; },
    get themeSwitchSeq() { return themeSwitchSeq; },
    set themeSwitchSeq(value) { themeSwitchSeq = value; },
    get toggleBranch() { return toggleBranch; },
    get tracedNodeId() { return tracedNodeId; },
    set tracedNodeId(value) { tracedNodeId = value; },
    get triggerFor() { return triggerFor; },
    get unrubberBand() { return unrubberBand; },
    get updateDetailScale() { return updateDetailScale; },
    get updateMinimapVisibility() { return updateMinimapVisibility; },
    get updatePaletteSelection() { return updatePaletteSelection; },
    get variantFor() { return variantFor; },
    get view() { return view; },
    set view(value) { view = value; },
    get viewport() { return viewport; },
    get vpHeight() { return vpHeight; },
    set vpHeight(value) { vpHeight = value; },
    get vpLeft() { return vpLeft; },
    set vpLeft(value) { vpLeft = value; },
    get vpTop() { return vpTop; },
    set vpTop(value) { vpTop = value; },
    get vpWidth() { return vpWidth; },
    set vpWidth(value) { vpWidth = value; },
    get warmBindingStandby() { return warmBindingStandby; },
    get warmRunId() { return warmRunId; },
    set warmRunId(value) { warmRunId = value; },
    get warmTaskController() { return warmTaskController; },
    set warmTaskController(value) { warmTaskController = value; },
    get warmTimer() { return warmTimer; },
    set warmTimer(value) { warmTimer = value; },
    get warmUrlToCache() { return warmUrlToCache; },
    get wheel() { return wheel; },
    get WHEEL_DECEL() { return WHEEL_DECEL; },
    get WHEEL_FOLLOW_K() { return WHEEL_FOLLOW_K; },
    get WHEEL_GAP() { return WHEEL_GAP; },
    get WHEEL_RUBBER() { return WHEEL_RUBBER; },
    get WHEEL_SETTLE_K() { return WHEEL_SETTLE_K; },
    get WHEEL_STEP() { return WHEEL_STEP; },
    get wheelEntries() { return wheelEntries; },
    get wheelSettleTimer() { return wheelSettleTimer; },
    set wheelSettleTimer(value) { wheelSettleTimer = value; },
    get ZOOM_OMEGA() { return ZOOM_OMEGA; },
    get ZOOM_STEP() { return ZOOM_STEP; },
    get zoomAroundImmediate() { return zoomAroundImmediate; },
    get zoomAroundSpring() { return zoomAroundSpring; },
    get zoomDetail() { return zoomDetail; },
    get zoomIn() { return zoomIn; },
    get zoomOut() { return zoomOut; },
    get zoomValue() { return zoomValue; }
  };
  const syncViewportMetrics = create_syncViewportMetrics(__journeyScope);
  const cameraBounds = create_cameraBounds(__journeyScope);
  const commitCamera = create_commitCamera(__journeyScope);
  const stopMotion = create_stopMotion(__journeyScope);
  const scheduleFrame = create_scheduleFrame(__journeyScope);
  const onFrame = create_onFrame(__journeyScope);
  const stepMotion = create_stepMotion(__journeyScope);
  const isOutOfBounds = create_isOutOfBounds(__journeyScope);
  const settleBoundsIfNeeded = create_settleBoundsIfNeeded(__journeyScope);
  const startInertia = create_startInertia(__journeyScope);
  const flyTo = create_flyTo(__journeyScope);
  const springPanBy = create_springPanBy(__journeyScope);
  const zoomAroundSpring = create_zoomAroundSpring(__journeyScope);
  const zoomAroundImmediate = create_zoomAroundImmediate(__journeyScope);
  const scheduleWheelSettle = create_scheduleWheelSettle(__journeyScope);
  const targetScaleForStep = create_targetScaleForStep(__journeyScope);
  const fitMetrics = create_fitMetrics(__journeyScope);
  const fitCanvas = create_fitCanvas(__journeyScope);
  const focusBounds = create_focusBounds(__journeyScope);
  const rubberBand = create_rubberBand(__journeyScope);
  const unrubberBand = create_unrubberBand(__journeyScope);
  const applyRubber = create_applyRubber(__journeyScope);
  const invertRubber = create_invertRubber(__journeyScope);
  const createLayerImage = create_createLayerImage(__journeyScope);
  const markBindingFailed = create_markBindingFailed(__journeyScope);
  const restoreBindingLayers = create_restoreBindingLayers(__journeyScope);
  const switchBindingToTheme = create_switchBindingToTheme(__journeyScope);
  const themeSwitch = create_themeSwitch(__journeyScope);
  const applyTheme = create_applyTheme(__journeyScope);
  const skipActiveThemeTransition = create_skipActiveThemeTransition(__journeyScope);
  const animateThemeIcon = create_animateThemeIcon(__journeyScope);
  const setTheme = create_setTheme(__journeyScope);
  const finishInitialLoader = create_finishInitialLoader(__journeyScope);
  const trackInitialLoad = create_trackInitialLoad(__journeyScope);
  const maxWheelIndex = create_maxWheelIndex(__journeyScope);
  const renderWheel = create_renderWheel(__journeyScope);
  const stopWheelMotion = create_stopWheelMotion(__journeyScope);
  const scheduleWheelFrame = create_scheduleWheelFrame(__journeyScope);
  const syncDetailToWheelIndex = create_syncDetailToWheelIndex(__journeyScope);
  const springWheelTo = create_springWheelTo(__journeyScope);
  const stepWheel = create_stepWheel(__journeyScope);
  const scrubWheelBy = create_scrubWheelBy(__journeyScope);
  const clearFlipGhost = create_clearFlipGhost(__journeyScope);
  const animateDetailOpen = create_animateDetailOpen(__journeyScope);
  const animateDetailClose = create_animateDetailClose(__journeyScope);
  const updateMinimapVisibility = create_updateMinimapVisibility(__journeyScope);
  const drawMinimap = create_drawMinimap(__journeyScope);
  const panToMinimapPoint = create_panToMinimapPoint(__journeyScope);
  const paletteEntries = create_paletteEntries(__journeyScope);
  const renderPalette = create_renderPalette(__journeyScope);
  const updatePaletteSelection = create_updatePaletteSelection(__journeyScope);
  const openPalette = create_openPalette(__journeyScope);
  const closePalette = create_closePalette(__journeyScope);
  const executePaletteItem = create_executePaletteItem(__journeyScope);
  const isNodeInViewport = create_isNodeInViewport(__journeyScope);
  const distanceToViewportCenter = create_distanceToViewportCenter(__journeyScope);
  const retainDecoded = create_retainDecoded(__journeyScope);
  const warmUrlToCache = create_warmUrlToCache(__journeyScope);
  const warmBindingStandby = create_warmBindingStandby(__journeyScope);
  const prefetchDetailNeighbors = create_prefetchDetailNeighbors(__journeyScope);
  const runPostTask = create_runPostTask(__journeyScope);
  const cancelWarmup = create_cancelWarmup(__journeyScope);
  const scheduleOppositeThemeWarmup = create_scheduleOppositeThemeWarmup(__journeyScope);
  const startOppositeThemeWarmup = create_startOppositeThemeWarmup(__journeyScope);
  const escalateOppositeThemeWarmup = create_escalateOppositeThemeWarmup(__journeyScope);
  const rebuildView = create_rebuildView(__journeyScope);
  const toggleBranch = create_toggleBranch(__journeyScope);
  const branchButton = create_branchButton(__journeyScope);
  const openScreen = create_openScreen(__journeyScope);
  const closeDetail = create_closeDetail(__journeyScope);
  const finishDetail = create_finishDetail(__journeyScope);
  const showDetail = create_showDetail(__journeyScope);
  const switchDetail = create_switchDetail(__journeyScope);
  const cancelDetailPan = create_cancelDetailPan(__journeyScope);
  const resetDetailZoom = create_resetDetailZoom(__journeyScope);
  const zoomDetail = create_zoomDetail(__journeyScope);
  const render = create_render(__journeyScope);
  const setTracedNode = create_setTracedNode(__journeyScope);
  const settleHistory = create_settleHistory(__journeyScope);
  const resolveNode = create_resolveNode(__journeyScope);
  const locateNode = create_locateNode(__journeyScope);
  const applyLocation = create_applyLocation(__journeyScope);
  const recordSample = create_recordSample(__journeyScope);
  const computeReleaseVelocity = create_computeReleaseVelocity(__journeyScope);
  const releasePointer = create_releasePointer(__journeyScope);
  const cancelGesture = create_cancelGesture(__journeyScope);
  const beginSingleDrag = create_beginSingleDrag(__journeyScope);
  const beginPinch = create_beginPinch(__journeyScope);
  const normalizeWheelDelta = create_normalizeWheelDelta(__journeyScope);
  const zoomTarget = create_zoomTarget(__journeyScope);
  const destroy = create_destroy(__journeyScope);

  if (!root) throw new Error('mountJourney requires a mount container element');
  const shell = options.shell;
  const standalone = options.standalone === true;
  const syncUrl = options.syncUrl ?? standalone;
  const persistTheme = options.persistTheme ?? standalone;
  const manageTitle = options.documentTitle ?? standalone;
  const rootNode = options.shadowRoot || root.getRootNode?.() || document;
  const isShadow = typeof ShadowRoot !== 'undefined' && rootNode instanceof ShadowRoot;
  const themeHost = options.themeHost || (standalone ? document.documentElement : isShadow ? rootNode.host : root);
  const overlayHost = options.overlayHost || (standalone ? document.body : isShadow ? rootNode : root);
  const getActiveElement = () => (isShadow ? rootNode.activeElement : document.activeElement);
  const ac = new AbortController();
  const { signal } = ac;
  // Only stable mount-owned targets use the lifetime signal; transient graph nodes remain GC-owned.
  const listen = (target, type, fn, opts = {}) => target.addEventListener(type, fn, {...(typeof opts === 'boolean' ? {capture:opts} : opts), signal});
  const observers = [];
  const nodeEls = new Map();
  root.classList.add('ujr-root');
  if (!standalone) root.classList.add('is-embedded');
  const make = (tag, props = {}, ...children) => {
    const element = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
      if (key.startsWith('on')) element.addEventListener(key.slice(2).toLowerCase(), value);
      else if (key === 'class') element.className = value;
      else element.setAttribute(key, String(value));
    }
    for (const child of children.flat()) if (child != null) element.append(child instanceof Node ? child : document.createTextNode(String(child)));
    return element;
  };
  const svg = (tag, props = {}, ...children) => {
    const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(props)) element.setAttribute(key, String(value));
    element.append(...children);
    return element;
  };
  // Minimal stroke icons drawn in currentColor.
  const line = {fill:'none', stroke:'currentColor', 'stroke-linecap':'round', 'stroke-linejoin':'round'};
  const ICONS = {
    minus: [14, [['path', {...line, d:'M3.79167 7H10.2083'}]]],
    plus: [14, [['path', {...line, d:'M3.79167 7H10.2083M7 3.79167V10.2083'}]]],
    expand: [14, [['path', {...line, d:'M8.60417 8.60417L11.8125 11.8125M8.60417 5.39583L11.8125 2.1875M11.8125 9.13894V11.8125H9.1389M11.8125 4.86111V2.1875H9.1389M2.1875 9.13894V11.8125H4.86111M2.1875 11.8125L5.39583 8.60417M2.1875 4.86111V2.1875H4.86111M5.39583 5.39583L2.1875 2.1875'}]]],
    arrowLeft: [14, [['path', {...line, d:'M7 11.5208L2.47917 7L7 2.47917M11.5208 7H2.47917'}]]],
    arrowRight: [14, [['path', {...line, d:'M2.47917 7H11.5208M7 2.47917L11.5208 7L7 11.5208'}]]],
    close: [12, [['path', {...line, 'stroke-width':1.2, d:'M3 3L9 9M9 3L3 9'}]]],
    chevron: [12, [['path', {...line, 'stroke-width':.75, d:'M3.375 4.6875L6 7.3125L8.625 4.6875'}]]],
    sun: [14, [['path', {fill:'currentColor', d:'M7 9.625C8.44975 9.625 9.625 8.44975 9.625 7C9.625 5.55025 8.44975 4.375 7 4.375C5.55025 4.375 4.375 5.55025 4.375 7C4.375 8.44975 5.55025 9.625 7 9.625Z'}],
      ['path', {...line, 'stroke-width':1.2, d:'M7 1.12306V2.29845M7 11.7015V12.8769M2.84591 2.84496L3.67456 3.67361M10.3266 10.3263L11.1552 11.1549M1.12308 7H2.29846M11.7018 7H12.8772M3.67456 10.3263L2.84591 11.1549M11.1552 2.84496L10.3266 3.67361'}]]],
    moon: [14, [['path', {fill:'currentColor', opacity:.3, d:'M12.1037 7.27177C12.0505 8.25706 11.7131 9.20586 11.1322 10.0035C10.5513 10.8011 9.75175 11.4133 8.83029 11.7662C7.90883 12.1192 6.90488 12.1976 5.93979 11.9921C4.97469 11.7866 4.08978 11.306 3.39202 10.6083C2.69426 9.91061 2.21353 9.02575 2.00794 8.06068C1.80234 7.09561 1.88069 6.09164 2.2335 5.17015C2.58632 4.24865 3.1985 3.44908 3.99604 2.86808C4.79358 2.28709 5.74234 1.94954 6.72763 1.89625C6.95747 1.88376 7.07779 2.1573 6.95577 2.35196C5.99802 3.88433 5.59498 5.59893 6.998 7.00196C8.40103 8.40499 10.1156 8.00194 11.648 7.04419C11.8432 6.92218 12.1162 7.04192 12.1037 7.27177Z'}]]],
  };
  const icon = name => {
    const [size, shapes] = ICONS[name];
    return svg('svg', {class:`icon icon-${name}`, width:size, height:size, viewBox:`0 0 ${size} ${size}`, 'aria-hidden':'true'},
      ...shapes.map(([tag, props]) => svg(tag, props)));
  };
  try {
    if (!data || data.schemaVersion !== 2 || !data.graph?.nodes?.length) throw new Error('Invalid journey');
    const branches = data.branches || [];
    const nodes = [...data.graph.nodes, ...branches.flatMap(branch => branch.nodes)];
    const ids = new Set(nodes.map(node => node.id));
    if (ids.size !== nodes.length || new Set(branches.map(branch => branch.id)).size !== branches.length) throw new Error('Duplicate id');
    for (const branch of branches) {
      if (!data.graph.nodes.some(node => node.id === branch.from) || !branch.nodes.length || !branch.bounds ||
          !['x', 'y', 'width', 'height'].every(key => Number.isFinite(branch.bounds[key])) ||
          branch.bounds.width <= 0 || branch.bounds.height <= 0) throw new Error('Invalid branch');
    }
    for (const node of nodes) {
      if (node.kind === 'screen' && !data.screens[node.screen]) throw new Error('Unknown screenshot');
    }
    for (const edge of [...data.graph.edges, ...branches.flatMap(branch => branch.edges)]) if (!ids.has(edge.from) || !ids.has(edge.to) || edge.points.length < 2) throw new Error('Unknown edge');
  } catch {
    root.classList.remove('is-loading');
    if (shell) throw new Error('Journey unavailable');
    root.replaceChildren(make('p', {class:'journey-failure'}, 'Journey unavailable'));
    return { destroy() { ac.abort(); } };
  }

  // Motion primitives: strong ease-out and critically-damped (zero-overshoot) linear() spring.
  const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';
  const SPRING_SNAPPY = CSS.supports('animation-timing-function', 'linear(0, 1)')
    ? 'linear(0, 0.068 5%, 0.209 10%, 0.365 15%, 0.507 20%, 0.629 25%, 0.725 30%, 0.797 35%, 0.852 40%, 0.925 50%, 0.964 60%, 0.982 70%, 0.992 80%, 0.998 90%, 1)'
    : EASE_OUT;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  if (manageTitle) document.title = data.title;
  // The pill shows only "Zoom"; the current scale stays available to assistive technology.
  const zoomValue = shell?.zoomValue || make('span', {class:'sr-only zoom-value', id:'zoom-value'}, '100%');
  const zoomOut = shell?.zoomOut || make('button', {class:'zoom-step', type:'button', 'aria-label':'Zoom out', title:'Zoom out', 'aria-describedby':'zoom-value'}, icon('minus'));
  const zoomIn = shell?.zoomIn || make('button', {class:'zoom-step', type:'button', 'aria-label':'Zoom in', title:'Zoom in', 'aria-describedby':'zoom-value'}, icon('plus'));
  const fit = shell?.fit || make('button', {class:'fit-control', type:'button', 'aria-label':'Fit to screen', title:'Fit to screen'}, icon('expand'));
  const viewport = shell?.viewport || make('section', {class:'journey-viewport', tabindex:'0', 'aria-label':'User journey canvas. Drag, scroll, or use arrow keys to explore.'});
  const canvas = shell?.canvas || make('div', {class:'journey-canvas'});
  if (!shell) viewport.append(canvas);
  const announcement = shell?.announcement || make('span', {class:'sr-only', 'aria-live':'polite'});
  let theme = options.theme === 'dark' ? 'dark' : options.theme === 'light' ? 'light' : 'light';
  if (!options.theme && persistTheme) {
    try { theme = localStorage.getItem('journey-theme') === 'dark' ? 'dark' : 'light'; } catch {}
  }
  themeHost.dataset.theme = theme;
  const themeButtons = [];
  const imageBindings = [];
  const variantFor = (screen, target = theme) => screen.variants?.[target] || screen;
  // Card shape follows the capture's platform: the screen's own, else the journey's, else a portrait capture is mobile.
  const platformFor = screen => screen.platform || data.platform || (screen.variants?.light?.height > screen.variants?.light?.width ? 'mobile' : 'desktop-web');
  const setLqip = (el, variant) => {
    if (!el) return;
    if (Number.isInteger(variant?.lqip)) el.style.setProperty('--lqip', String(variant.lqip));
    else el.style.removeProperty('--lqip');
  };
  const decodeImage = img => {
    if (!img) return Promise.resolve();
    if (img.complete && img.naturalWidth > 0) return img.decode ? img.decode().catch(() => {}) : Promise.resolve();
    if (img.decode) return img.decode().catch(() => {});
    return new Promise(resolve => {
      const prevLoad = img.onload, prevErr = img.onerror;
      const done = () => resolve();
      img.onload = e => { prevLoad?.(e); done(); };
      img.onerror = e => { prevErr?.(e); done(); };
    });
  };
  // createLayerImage moved to modules/theme-engine.js
  // markBindingFailed moved to modules/theme-engine.js
  // restoreBindingLayers moved to modules/theme-engine.js
  // Zero-DOM-churn dual-layer swap: never detaches mounted <img> elements or mutates .src during normal theme switches.
  // switchBindingToTheme moved to modules/theme-engine.js
  // Light / Dark as two pressed-state icon buttons in the header, with hover/focus intent escalation.
  // themeSwitch moved to modules/theme-engine.js
  // applyTheme moved to modules/theme-engine.js
  let themeSwitchSeq = 0;
  let activeThemeTransition = null;
  // skipActiveThemeTransition moved to modules/theme-engine.js
  // animateThemeIcon moved to modules/theme-engine.js
  // setTheme moved to modules/theme-engine.js
  const headerActions = shell?.headerActions || make('div', {class:'header-actions'});
  const installButton = data.install ? (() => {
    const status = shell?.installStatus || make('span', {class:'header-install-status'}, 'Copy');
    const swapLabel = text => {
      if (reducedMotion.matches) { status.textContent = text; return; }
      status.classList.add('is-swapping');
      status.textContent = text;
      if (!signal.aborted) requestAnimationFrame(() => { if (!signal.aborted) status.classList.remove('is-swapping'); });
    };
    const onCopy = async () => {
      clearTimeout(button.timer);
      let label = 'Copied';
      try { await navigator.clipboard.writeText(data.install); }
      catch { label = 'Copy failed'; }
      if (signal.aborted) return;
      swapLabel(label);
      announcement.textContent = `${label} install command`;
      if (!signal.aborted) button.timer = setTimeout(() => swapLabel('Copy'), 1600);
    };
    const button = shell?.installButton || make('button', {class:'control header-install', type:'button', 'aria-label':`Copy install command: ${data.install}`, title:data.install, onClick:onCopy}, make('span', {class:'header-install-cmd'}, data.install), status);
    if (shell?.installButton) button.addEventListener('click', onCopy, {signal});
    return button;
  })() : null;
  const repoLink = data.repo && /^https:\/\/\S+$/.test(data.repo)
    ? make('a', {class:'control header-repo', href:data.repo, target:'_blank', rel:'noopener noreferrer'}, 'GitHub ↗')
    : null;
  if (shell) themeSwitch();
  else headerActions.append(...[installButton, repoLink, themeSwitch()].filter(Boolean));
  const header = shell?.header || make('header', {class:'journey-header'}, make('div', {class:'journey-title'}, make('h1', {}, data.title), data.subtitle ? make('span', {}, data.subtitle) : null), headerActions);
  const minimapCanvas = shell?.minimapCanvas || make('canvas', {'aria-hidden':'true'});
  const minimap = shell?.minimap || make('div', {class:'canvas-minimap is-hidden', role:'region', 'aria-label':'Canvas minimap. Click or drag to navigate.'}, minimapCanvas);
  const canvasRegion = shell?.canvasRegion || make('div', {class:'canvas-region'}, viewport, minimap,
    make('div', {class:'canvas-controls'},
      make('div', {class:'zoom-controls', role:'group', 'aria-label':'Canvas zoom'}, zoomOut, make('span', {class:'zoom-label', 'aria-hidden':'true'}, 'Zoom'), zoomValue, zoomIn), fit));
  const existingLoader = root.querySelector('.journey-loader');
  const loaderEl = existingLoader || make('div', {class:'journey-loader', role:'status', 'aria-live':'polite'},
    make('header', {class:'journey-header'},
      make('div', {class:'journey-title'},
        make('p', {class:'loader-label'}, 'Loading journey...'),
        make('span', {class:'loader-progress'}, '0%'))));
  const loaderProgress = loaderEl.querySelector('.loader-progress');
  let initialLoadSettled = false;
  let initialLoadCapTimer = 0;
  // finishInitialLoader moved to modules/loader-engine.js
  // trackInitialLoad moved to modules/loader-engine.js
  if (!shell) root.replaceChildren(header, canvasRegion, announcement, loaderEl);

  // ---------------------------------------------------------------------------
  // Full-Window Detail Viewer & Tactile 3D Focus Wheel
  // ---------------------------------------------------------------------------
  // The detail is a full-window viewer: a rotary focus wheel of every screen,
  // the enlarged screenshot (morphed via Shared-Element Spring FLIP), and
  // Prev / branch actions / Next below it.
  const dialogTitle = shell?.overlays?.dialogTitle || make('h2', {id:'screen-dialog-title', class:'sr-only'});
  const dialogStatus = shell?.overlays?.dialogStatus || make('p', {class:'sr-only', id:'detail-status'});
  const detailVeil = shell?.overlays?.detailVeil || make('div', {class:'detail-veil', 'aria-hidden':'true'});
  // Narrow windows hide the outline; this caption repeats the open screen's title and state there.
  const caption = shell?.overlays?.caption || make('p', {class:'detail-caption', 'aria-hidden':'true'});
  const fullImage = shell?.overlays?.fullImage || make('img', {draggable:'false'});
  const imageFrame = shell?.overlays?.imageFrame || make('div', {class:'dialog-image smooth-corners'}, fullImage);
  const dialogActions = shell?.overlays?.dialogActions || make('div', {class:'dialog-actions'});
  // Main-path screens in graph order, each followed by the screens of the branches it opens.
  const sequence = [];
  for (const node of data.graph.nodes) {
    if (node.kind === 'screen') sequence.push({node, depth:0});
    for (const branch of (data.branches || []).filter(branch => branch.from === node.id))
      for (const item of branch.nodes) if (item.kind === 'screen') sequence.push({node:item, depth:1});
  }
  const outlineItems = new Map(sequence.map(({node, depth}, index) => {
    const onSelect = () => {
      if (wheel.suppressClick) { wheel.suppressClick = false; return; }
      switchDetail(node);
    };
    const existing = shell?.overlays?.outlineEntries[index];
    if (existing) { existing.firstElementChild.addEventListener('click', onSelect, {signal}); return [node.id, existing]; }
    return [node.id, make('li', {class:`outline-entry depth-${depth}`, 'data-index':index},
      make('button', {class:'outline-item', type:'button', onClick:onSelect}, node.title))];
  }));
  const outlineList = shell?.overlays?.outlineList || make('ol', {}, ...outlineItems.values());
  const outline = shell?.overlays?.outline || make('nav', {class:'detail-outline', 'aria-label':'Screens'}, outlineList);
  const step = (label, iconName, offset) => {
    const onStep = () => {
      const index = sequence.findIndex(entry => entry.node.id === detail.node?.id);
      if (sequence[index + offset]) switchDetail(sequence[index + offset].node);
    };
    const existing = offset < 0 ? shell?.overlays?.previous : shell?.overlays?.next;
    if (existing) { existing.addEventListener('click', onStep, {signal}); return existing; }
    const parts = [make('span', {class:'detail-step-icon'}, icon(iconName)), make('span', {}, label)];
    return make('button', {class:'control detail-step', type:'button', onClick:onStep}, ...(offset < 0 ? parts : parts.reverse()));
  };
  const previous = step('Prev', 'arrowLeft', -1), next = step('Next', 'arrowRight', 1);
  const detailStage = shell?.overlays?.detailStage || make('div', {class:'detail-stage'}, imageFrame);
  const bar = shell?.overlays?.bar || make('div', {class:'detail-bar'}, previous, dialogActions, next);
  const dialog = shell?.overlays?.dialog || make('dialog', {class:'image-dialog', 'aria-labelledby':'screen-dialog-title', 'aria-describedby':'detail-status'}, detailVeil, dialogTitle, dialogStatus, outline, detailStage, caption, bar);
  if (!shell?.overlays) overlayHost.append(dialog);
  listen(dialog, 'click', event => {
    // The second click of a double-click that opened the detail is not a dismissal.
    if (event.detail < 2 && [dialog, detailStage].includes(event.target)) closeDetail();
  });
  let lastDetailRect = null;
  const updateDetailScale = () => {
    if (!signal.aborted && detail.node && imageFrame.offsetWidth) {
      dialog.style.setProperty('--detail-scale', String(imageFrame.offsetWidth / (detail.node.width || 160)));
      if (dialog.open && !detailFlipActive) {
        lastDetailRect = imageFrame.getBoundingClientRect();
        // Use the final decoded image geometry for the reverse FLIP, never the 2px cold frame.
        if (fullImage.complete && fullImage.naturalWidth > 0) imageFrame.dataset.lastRadius = getComputedStyle(imageFrame).borderTopLeftRadius;
      }
    }
  };
  const detailResizeObs = new ResizeObserver(updateDetailScale);
  detailResizeObs.observe(imageFrame);
  observers.push(detailResizeObs);
  listen(fullImage, 'load', updateDetailScale);

  // ---------------------------------------------------------------------------
  // Virtual Camera & Physics Engine
  // ---------------------------------------------------------------------------
  const MIN_SCALE = 0.05;
  const MAX_SCALE = 4;
  const ZOOM_STEP = 1.25;
  const RUBBER_COEFF = 0.55;
  const DECEL = 0.997;              // Apple UIScrollView-style per-ms decay
  const LN_DECEL = Math.log(DECEL);
  const BOUND_OMEGA = 0.015;        // Critically damped boundary spring (rad/ms)
  const ZOOM_OMEGA = 0.022;         // Snappy focal-locked log-zoom spring
  const PAN_OMEGA = 0.018;          // Keyboard/impulse pan spring
  const WHEEL_FOLLOW_K = 0.032;     // Direct first-order tracking during scroll (zero overshoot)
  const WHEEL_SETTLE_K = 0.020;     // Weighted zero-bounce settle to detent / clicked item
  const WHEEL_RUBBER = 0.45;        // Tight, grounded overscroll resistance at list ends (~8px max)
  const WHEEL_DECEL = 0.990;        // Calm drag-flick decay
  const LN_WHEEL_DECEL = Math.log(WHEEL_DECEL);
  const FLING_MIN_SPEED = 0.08;     // px/ms threshold to launch inertial glide
  const MAX_FLING_SPEED = 4.5;      // px/ms ceiling
  const FLY_RHO = 1.42;             // van Wijk & Nuij (2003) optimal rho

  let view = data.graph;
  const expanded = new Set();
  const returnViews = new Map();
  // The canvas opens at 100% from its top-left corner; only Fit to screen makes it follow the window.
  const cam = {x:0, y:0, scale:1};
  let fitting = false;
  let vpWidth = 0, vpHeight = 0, vpLeft = 0, vpTop = 0;
  let lastZoomText = '', lastZoomOutDisabled = null, lastZoomInDisabled = null;
  const branchRegionRects = new Map();

  // syncViewportMetrics moved to modules/camera-engine.js
  syncViewportMetrics();

  // cameraBounds moved to modules/camera-engine.js

  // Apple WWDC "Designing Fluid Interfaces" non-linear rubber-band & exact inverse.
  // rubberBand moved to modules/spring-physics.js
  // unrubberBand moved to modules/spring-physics.js
  // applyRubber moved to modules/spring-physics.js
  // invertRubber moved to modules/spring-physics.js

  // Exact analytical critically-damped spring: x'' + 2*w*x' + w^2*(x - target) = 0.
  

  // ---------------------------------------------------------------------------
  // Smooth Elastic Focus List Physics (Left Detail Scrubber)
  // ---------------------------------------------------------------------------
  const wheelEntries = [...outlineItems.values()];
  const WHEEL_STEP = 28;
  const WHEEL_GAP = 14;
  const wheel = {
    pos: 0,
    vel: 0,
    target: 0,
    rawTarget: 0,
    activeH: 22,
    curActiveH: 22,
    syncOnGlide: false,
    settleK: WHEEL_SETTLE_K,
    mode: 'idle',
    raf: 0,
    last: 0,
    snapTimer: 0,
    scrub: null,
    samples: [],
    lastSwitchAt: 0,
    suppressClick: false,
  };

  // maxWheelIndex moved to modules/detail-wheel.js

  // renderWheel moved to modules/detail-wheel.js

  // stopWheelMotion moved to modules/detail-wheel.js

  // scheduleWheelFrame moved to modules/detail-wheel.js

  // syncDetailToWheelIndex moved to modules/detail-wheel.js

  // springWheelTo moved to modules/detail-wheel.js

  // stepWheel moved to modules/detail-wheel.js

  // scrubWheelBy moved to modules/detail-wheel.js

  // Direct pointer drag-scrub on the left focus list with calm inertia + zero-bounce detent.
  listen(outline, 'pointerdown', event => {
    if (!dialog.open || (event.pointerType === 'mouse' && event.button !== 0)) return;
    stopWheelMotion();
    wheel.suppressClick = false;
    const maxIdx = maxWheelIndex();
    const rawPos = wheel.pos < 0 ? -unrubberBand(-wheel.pos, WHEEL_RUBBER) : wheel.pos > maxIdx ? maxIdx + unrubberBand(wheel.pos - maxIdx, WHEEL_RUBBER) : wheel.pos;
    wheel.scrub = {id:event.pointerId, startY:event.clientY, lastY:event.clientY, rawPos, active:false};
    wheel.samples = [{y:event.clientY, t:performance.now()}];
  });
  listen(outline, 'pointermove', event => {
    const s = wheel.scrub;
    if (!s || s.id !== event.pointerId) return;
    if (event.pointerType === 'mouse' && !(event.buttons & 1)) { wheel.scrub = null; outline.classList.remove('is-scrubbing'); return; }
    if (!s.active) {
      if (Math.abs(event.clientY - s.startY) < 4) return;
      s.active = true;
      try { outline.setPointerCapture(event.pointerId); } catch {}
      outline.classList.add('is-scrubbing');
    }
    event.preventDefault();
    const dy = event.clientY - s.lastY;
    s.lastY = event.clientY;
    s.rawPos -= dy / 36;
    const maxIdx = maxWheelIndex();
    if (s.rawPos < 0) wheel.pos = -rubberBand(-s.rawPos, WHEEL_RUBBER);
    else if (s.rawPos > maxIdx) wheel.pos = maxIdx + rubberBand(s.rawPos - maxIdx, WHEEL_RUBBER);
    else wheel.pos = s.rawPos;
    const now = event.timeStamp || performance.now();
    wheel.samples.push({y:event.clientY, t:now});
    while (wheel.samples.length > 2 && wheel.samples[0].t < now - 90) wheel.samples.shift();
    syncDetailToWheelIndex(wheel.pos);
    renderWheel();
  });
  const endWheelScrub = event => {
    const s = wheel.scrub;
    if (!s || s.id !== event.pointerId) return;
    if (outline.hasPointerCapture(event.pointerId)) {
      try { outline.releasePointerCapture(event.pointerId); } catch {}
    }
    wheel.scrub = null;
    outline.classList.remove('is-scrubbing');
    if (!s.active) return;
    wheel.suppressClick = true;
    const now = event.timeStamp || performance.now();
    let vel = 0;
    if (wheel.samples.length >= 3 && now - wheel.samples.at(-1).t < 85) {
      const dt = wheel.samples.at(-1).t - wheel.samples[0].t;
      if (dt >= 16) vel = clamp(-((wheel.samples.at(-1).y - wheel.samples[0].y) / 36) / dt, -0.025, 0.025);
    }
    wheel.samples.length = 0;
    if (!reducedMotion.matches && Math.abs(vel) > 0.003) {
      wheel.mode = 'inertia';
      wheel.vel = vel;
      wheel.last = performance.now();
      scheduleWheelFrame();
    } else {
      const detent = clamp(Math.round(wheel.pos), 0, maxWheelIndex());
      syncDetailToWheelIndex(detent);
      springWheelTo(detent, {animate:true});
    }
  };
  listen(outline, 'pointerup', endWheelScrub);
  listen(outline, 'pointercancel', endWheelScrub);
  listen(outline, 'lostpointercapture', endWheelScrub);

  // ---------------------------------------------------------------------------
  // Shared-Element Spring FLIP Morph (Open & Reverse-Close)
  // ---------------------------------------------------------------------------
  let detailFlipActive = false;
  let activeGhost = null;

  // clearFlipGhost moved to modules/detail-motion.js

  // animateDetailOpen moved to modules/detail-motion.js

  // animateDetailClose moved to modules/detail-motion.js

  // ---------------------------------------------------------------------------
  // Camera Commit, Physics Step & Geodesic Flight
  // ---------------------------------------------------------------------------
  // Single-property GPU commit; snaps to device pixel grid only at rest.
  // commitCamera moved to modules/camera-engine.js

  // ---------------------------------------------------------------------------
  // High-DPI Interactive Spatial Minimap (Toggle with M)
  // ---------------------------------------------------------------------------
  const minimapCtx = minimapCanvas.getContext('2d');
  let minimapUserHidden = false;
  let minimapScrub = null;
  let minimapGeom = {scale:1, ox:0, oy:0, w:160, h:100};

  // updateMinimapVisibility moved to modules/minimap.js

  // drawMinimap moved to modules/minimap.js

  // panToMinimapPoint moved to modules/minimap.js

  listen(minimap, 'pointerdown', event => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    minimapScrub = event.pointerId;
    try { minimap.setPointerCapture(event.pointerId); } catch {}
    panToMinimapPoint(event.clientX, event.clientY, false);
  });
  listen(minimap, 'pointermove', event => {
    if (minimapScrub !== event.pointerId) return;
    if (event.pointerType === 'mouse' && !(event.buttons & 1)) { minimapScrub = null; return; }
    event.preventDefault();
    panToMinimapPoint(event.clientX, event.clientY, false);
  });
  const endMinimapScrub = event => {
    if (minimapScrub !== event.pointerId) return;
    minimapScrub = null;
    if (minimap.hasPointerCapture(event.pointerId)) { try { minimap.releasePointerCapture(event.pointerId); } catch {} }
    commitCamera(true);
  };
  listen(minimap, 'pointerup', endMinimapScrub);
  listen(minimap, 'pointercancel', endMinimapScrub);
  listen(minimap, 'lostpointercapture', endMinimapScrub);

  // ---------------------------------------------------------------------------
  // Spatial Quick-Jump Command Palette (Cmd/Ctrl+K or /)
  // ---------------------------------------------------------------------------
  const paletteInput = shell?.overlays?.paletteInput || make('input', {class:'palette-input', type:'text', placeholder:'Jump to screen, branch, or action…', 'aria-label':'Search journey nodes and actions', autocomplete:'off', spellcheck:'false'});
  const paletteList = shell?.overlays?.paletteList || make('ul', {class:'palette-list', role:'listbox'});
  const paletteCard = shell?.overlays?.paletteCard || make('div', {class:'palette-card'},
    make('div', {class:'palette-input-row'}, paletteInput, make('span', {class:'palette-hint', 'aria-hidden':'true'}, 'ESC')),
    paletteList);
  const paletteOverlay = shell?.overlays?.paletteOverlay || make('div', {class:'palette-backdrop', role:'dialog', 'aria-modal':'true', 'aria-label':'Quick jump palette', hidden:'true'}, paletteCard);
  if (!shell?.overlays) overlayHost.append(paletteOverlay);

  let paletteOpen = false, paletteMatches = [], paletteIndex = 0, paletteReturnFocus = null;

  // paletteEntries moved to modules/command-palette.js

  

  // renderPalette moved to modules/command-palette.js

  // updatePaletteSelection moved to modules/command-palette.js

  // openPalette moved to modules/command-palette.js

  // closePalette moved to modules/command-palette.js

  // executePaletteItem moved to modules/command-palette.js

  listen(paletteOverlay, 'click', event => { if (event.target === paletteOverlay) closePalette(); });
  listen(paletteInput, 'input', () => { paletteIndex = 0; renderPalette(); });
  listen(paletteInput, 'keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); closePalette(); return; }
    if (event.key === 'ArrowDown') { event.preventDefault(); if (paletteMatches.length) { paletteIndex = (paletteIndex + 1) % paletteMatches.length; updatePaletteSelection(); } return; }
    if (event.key === 'ArrowUp') { event.preventDefault(); if (paletteMatches.length) { paletteIndex = (paletteIndex - 1 + paletteMatches.length) % paletteMatches.length; updatePaletteSelection(); } return; }
    if (event.key === 'Enter' && paletteMatches[paletteIndex]) { event.preventDefault(); executePaletteItem(paletteMatches[paletteIndex], event.shiftKey); }
  });

  // ---------------------------------------------------------------------------
  // Viewport-Prioritized Opposite-Theme Warmup & Retained Decode Cache
  // ---------------------------------------------------------------------------
  // Retains decoded HTMLImageElement / ImageBitmap refs in a bounded LRU map so Blink/WebKit never evict warm textures.
  const MAX_DECODE_CACHE = 64;
  const decodedCache = new Map();
  let warmTimer = 0;
  let warmTaskController = null;
  let warmRunId = 0;

  // isNodeInViewport moved to modules/image-cache.js

  // distanceToViewportCenter moved to modules/image-cache.js

  // retainDecoded moved to modules/image-cache.js

  // warmUrlToCache moved to modules/image-cache.js

  // warmBindingStandby moved to modules/image-cache.js

  // prefetchDetailNeighbors moved to modules/image-cache.js

  // runPostTask moved to modules/image-cache.js

  // cancelWarmup moved to modules/image-cache.js

  // scheduleOppositeThemeWarmup moved to modules/image-cache.js

  // startOppositeThemeWarmup moved to modules/image-cache.js

  // escalateOppositeThemeWarmup moved to modules/image-cache.js

  let motion = null;
  let rafId = 0;
  let wheelSettleTimer = 0;

  // stopMotion moved to modules/camera-engine.js

  // scheduleFrame moved to modules/camera-engine.js

  // onFrame moved to modules/camera-engine.js

  // stepMotion moved to modules/camera-engine.js

  // isOutOfBounds moved to modules/camera-engine.js

  // settleBoundsIfNeeded moved to modules/camera-engine.js

  // startInertia moved to modules/camera-engine.js

  // van Wijk & Nuij (2003) "Smooth and Efficient Zooming and Panning" geodesic flight.
  // flyTo moved to modules/camera-engine.js

  // springPanBy moved to modules/camera-engine.js

  // zoomAroundSpring moved to modules/camera-engine.js

  // zoomAroundImmediate moved to modules/camera-engine.js

  // scheduleWheelSettle moved to modules/camera-engine.js

  // targetScaleForStep moved to modules/camera-engine.js

  // fitMetrics moved to modules/camera-engine.js

  // fitCanvas moved to modules/camera-engine.js

  // focusBounds moved to modules/camera-engine.js

  // ---------------------------------------------------------------------------
  // Graph & Branch State
  // ---------------------------------------------------------------------------
  let freshlyExpandedBranch = null;
  // rebuildView moved to modules/branch-engine.js
  // toggleBranch moved to modules/branch-engine.js
  // branchButton moved to modules/branch-engine.js

  // ---------------------------------------------------------------------------
  // Screenshot Detail Dialog & History Ownership
  // ---------------------------------------------------------------------------
  const detail = {node:null, trigger:null, view:null};
  const page = Math.random().toString(36).slice(2);
  let awaitingPop = false, queuedOpen = null, settleTimer;
  const detailURL = id => {
    const url = new URL(location.href);
    if (id) url.searchParams.set('detail', id); else url.searchParams.delete('detail');
    return url;
  };
  const triggerFor = node => nodeEls.get(node.id)?.querySelector('.screen-button') || null;
  // openScreen moved to modules/detail-viewer.js
  // closeDetail moved to modules/detail-viewer.js
  // finishDetail moved to modules/detail-viewer.js
  // settleHistory moved to modules/navigation.js
  listen(dialog, 'close', () => { if (!dialog.open) finishDetail(); });
  // showDetail moved to modules/detail-viewer.js
  // Prev, Next and the rotary wheel move within the one detail history entry.
  // switchDetail moved to modules/detail-viewer.js

  // ---------------------------------------------------------------------------
  // Graph Rendering, Notes & History-Owned Links
  // ---------------------------------------------------------------------------
  
  // render moved to modules/graph-renderer.js
  // resolveNode moved to modules/navigation.js
  // locateNode moved to modules/navigation.js
  let locatedID;
  // applyLocation moved to modules/navigation.js

  // ---------------------------------------------------------------------------
  // Floating Controls & Resize Observer
  // ---------------------------------------------------------------------------
  const returnFocusAfterPointer = event => { if (event.detail !== 0) viewport.focus({preventScroll:true}); };
  listen(zoomOut, 'click', event => {
    syncViewportMetrics();
    zoomAroundSpring(targetScaleForStep(-1), vpWidth / 2, vpHeight / 2);
    returnFocusAfterPointer(event);
  });
  listen(zoomIn, 'click', event => {
    syncViewportMetrics();
    zoomAroundSpring(targetScaleForStep(1), vpWidth / 2, vpHeight / 2);
    returnFocusAfterPointer(event);
  });
  listen(fit, 'click', event => { fitCanvas({animate:true}); returnFocusAfterPointer(event); });
  const vpResizeObs = new ResizeObserver(() => {
    if (signal.aborted) return;
    syncViewportMetrics();
    if (fitting) fitCanvas({animate:false});
    else if (!motion && pointers.size === 0) commitCamera(true);
  });
  vpResizeObs.observe(viewport);
  observers.push(vpResizeObs);
  window.addEventListener('resize', syncViewportMetrics, {passive:true, signal});

  // ---------------------------------------------------------------------------
  // High-Frequency Unified Pointer Pipeline (Mouse, Pen, Multi-Touch)
  // ---------------------------------------------------------------------------
  const pointers = new Map();
  let drag = null;
  let pinch = null;
  let samples = [];
  let suppressPanClick = false;
  let spaceHeld = false;

  // recordSample moved to modules/gesture-engine.js

  // computeReleaseVelocity moved to modules/gesture-engine.js

  // releasePointer moved to modules/gesture-engine.js

  // cancelGesture moved to modules/gesture-engine.js

  // beginSingleDrag moved to modules/gesture-engine.js

  // beginPinch moved to modules/gesture-engine.js

  listen(viewport, 'pointerdown', event => {
    skipActiveThemeTransition();
    if (dialog.open) return;
    clearFlipGhost();
    const caughtGlide = motion?.mode === 'inertia' && (motion.traveled || 0) > 8 && Math.hypot(motion.vx, motion.vy) > 0.15;
    stopMotion();
    syncViewportMetrics();
    suppressPanClick = caughtGlide;
    const isMouse = event.pointerType === 'mouse';
    const isMiddle = isMouse && event.button === 1;
    const isSpaceDrag = isMouse && event.button === 0 && spaceHeld;
    const forcePan = isMiddle || isSpaceDrag;
    if (isMouse && event.button !== 0 && event.button !== 1) return;
    const control = event.target.closest('button, a, input, select, textarea, summary');
    if (!forcePan && control && !control.matches('.screen-button')) {
      if (event.pointerType !== 'touch' || pointers.size === 0) return;
    }
    if (forcePan) event.preventDefault();
    if (isMouse) {
      for (const id of pointers.keys()) releasePointer(id);
      pointers.clear();
      pinch = null;
    }
    if (pointers.size >= 2) return;
    pointers.set(event.pointerId, {x:event.clientX, y:event.clientY, type:event.pointerType});
    if (pointers.size === 2) {
      beginPinch();
      return;
    }
    const buttonMask = isMiddle ? 4 : 1;
    beginSingleDrag(event.pointerId, event.clientX, event.clientY, event.pointerType, buttonMask, forcePan, forcePan);
  });

  listen(viewport, 'pointermove', event => {
    if (!pointers.has(event.pointerId)) return;
    if (event.pointerType === 'mouse' && drag && !(event.buttons & drag.buttonMask)) {
      cancelGesture();
      return;
    }
    const coalesced = event.getCoalescedEvents?.();
    const list = coalesced?.length ? coalesced : [event];
    const latest = list[list.length - 1];
    const entry = pointers.get(event.pointerId);
    entry.x = latest.clientX;
    entry.y = latest.clientY;

    if (pinch && pointers.size === 2) {
      event.preventDefault();
      const [p1, p2] = [...pointers.values()];
      const midX = (p1.x + p2.x) / 2;
      const midY = (p1.y + p2.y) / 2;
      const dist = Math.max(1, Math.hypot(p2.x - p1.x, p2.y - p1.y));
      cam.scale = clamp(pinch.startScale * (dist / pinch.startDist), MIN_SCALE, MAX_SCALE);
      cam.x = (midX - vpLeft) - pinch.anchorWX * cam.scale;
      cam.y = (midY - vpTop) - pinch.anchorWY * cam.scale;
      recordSample(midX, midY, latest.timeStamp || performance.now());
      commitCamera(false);
      return;
    }

    if (!drag || drag.id !== event.pointerId) return;
    const threshold = drag.pointerType === 'touch' ? 6 : 4;
    if (!drag.active) {
      if (Math.hypot(latest.clientX - drag.startX, latest.clientY - drag.startY) < threshold) return;
      drag.active = true;
      fitting = false;
      try { viewport.setPointerCapture(event.pointerId); } catch {}
      viewport.classList.add('is-panning');
    }
    event.preventDefault();
    for (const sample of list) {
      drag.rawX += sample.clientX - drag.lastX;
      drag.rawY += sample.clientY - drag.lastY;
      drag.lastX = sample.clientX;
      drag.lastY = sample.clientY;
      recordSample(sample.clientX, sample.clientY, sample.timeStamp || performance.now());
    }
    const b = cameraBounds(cam.scale);
    cam.x = applyRubber(drag.rawX, b.minX, b.maxX, vpWidth);
    cam.y = applyRubber(drag.rawY, b.minY, b.maxY, vpHeight);
    commitCamera(false);
  });

  const endPointer = event => {
    if (!pointers.has(event.pointerId)) return;
    const wasPinch = Boolean(pinch);
    const wasActive = wasPinch || Boolean(drag?.active);
    releasePointer(event.pointerId);
    pointers.delete(event.pointerId);

    if (wasPinch && pointers.size === 1) {
      pinch = null;
      const [[remId, rem]] = [...pointers.entries()];
      beginSingleDrag(remId, rem.x, rem.y, rem.type, 1, true, true);
      return;
    }

    const now = event.timeStamp || performance.now();
    const [vx, vy] = wasActive ? computeReleaseVelocity(now) : [0, 0];
    drag = null;
    pinch = null;
    samples.length = 0;
    viewport.classList.remove('is-panning');
    if (wasActive) {
      suppressPanClick = true;
      if (event.type === 'pointerup') startInertia(vx, vy);
      else settleBoundsIfNeeded();
      if (!motion) commitCamera(true);
    }
  };
  window.addEventListener('pointerup', endPointer, {capture:true, signal});
  window.addEventListener('pointercancel', endPointer, {capture:true, signal});
  listen(viewport, 'lostpointercapture', endPointer);
  window.addEventListener('blur', () => {
    spaceHeld = false;
    viewport.classList.remove('is-space-pan');
    cancelGesture();
    gesture = null;
  }, {signal});
  window.addEventListener('pagehide', cancelGesture, {signal});

  listen(viewport, 'click', event => {
    if (!suppressPanClick || event.detail === 0) return;
    suppressPanClick = false;
    event.preventDefault(); event.stopPropagation();
  }, true);

  listen(viewport, 'dblclick', event => {
    if (dialog.open) return;
    if (event.target.closest('button, a, input, select, textarea, summary, .journey-node')) return;
    syncViewportMetrics();
    const fitted = fitMetrics();
    if (fitting || Math.abs(cam.scale - fitted.scale) < 0.04) {
      fitting = false;
      const targetScale = clamp(Math.max(1, fitted.scale * 2), MIN_SCALE, 2);
      const sx = event.clientX - vpLeft;
      const sy = event.clientY - vpTop;
      const wx = (sx - cam.x) / cam.scale;
      const wy = (sy - cam.y) / cam.scale;
      flyTo(vpWidth / 2 - wx * targetScale, vpHeight / 2 - wy * targetScale, targetScale, {animate:true});
    } else {
      fitCanvas({animate:true});
    }
  });

  // Delegated flow-edge hover tracing & hover pre-decode (zero per-node listeners).
  let tracedNodeId = null;
  // setTracedNode moved to modules/graph-renderer.js
  listen(canvas, 'pointerover', event => {
    if (event.pointerType !== 'mouse' || pointers.size > 0) return;
    const nodeEl = event.target.closest('.journey-node');
    setTracedNode(nodeEl?.dataset.node || null);
    const img = event.target.closest('.screen-button')?.querySelector('img.is-active, img');
    if (img) img.decode?.().catch(() => {});
  });
  listen(canvas, 'pointerleave', () => setTracedNode(null));

  // ---------------------------------------------------------------------------
  // Keyboard Spatial Navigation, Detail Wheel Stepping & Spacebar Hand Tool
  // ---------------------------------------------------------------------------
  const isEditableTarget = target => Boolean(target?.closest?.('input, textarea, select, [contenteditable]'));
  const isActivatableControl = target => Boolean(target?.closest?.('button, a, summary, input, textarea, select'));

  const isScopeActive = () => standalone || dialog.open || paletteOpen || root.contains(getActiveElement()) || (isShadow && document.activeElement === rootNode.host);

  window.addEventListener('keydown', event => {
    if (!isScopeActive()) return;
    const target = event.composedPath?.()[0] || event.target;
    const mod = event.ctrlKey || event.metaKey;
    // Cmd/Ctrl+K toggles the spatial quick-jump command palette anywhere outside detail.
    if (mod && event.key.toLowerCase() === 'k' && !dialog.open) {
      event.preventDefault();
      if (paletteOpen) closePalette(); else openPalette();
      return;
    }
    if (paletteOpen || isEditableTarget(target)) return;
    // '/' opens quick-jump palette when canvas is focused.
    if (event.key === '/' && !mod && !event.altKey && !dialog.open && !isActivatableControl(target)) {
      event.preventDefault();
      openPalette();
      return;
    }
    // 'M' toggles the spatial minimap.
    if (event.key.toLowerCase() === 'm' && !mod && !event.altKey && !dialog.open && !isActivatableControl(target)) {
      event.preventDefault();
      minimapUserHidden = !minimapUserHidden;
      drawMinimap();
      return;
    }
    // Arrow keys spin smoothly through the focus wheel while the detail is open.
    if (dialog.open) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (detailZoom > 1) return;
      const idx = sequence.findIndex(entry => entry.node.id === detail.node?.id);
      if (idx < 0) return;
      if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
        if (sequence[idx - 1]) { event.preventDefault(); switchDetail(sequence[idx - 1].node); }
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
        if (sequence[idx + 1]) { event.preventDefault(); switchDetail(sequence[idx + 1].node); }
      }
      return;
    }
    if (event.code === 'Space' && !mod && !event.altKey) {
      if (isActivatableControl(target)) return;
      event.preventDefault();
      if (!spaceHeld) {
        spaceHeld = true;
        viewport.classList.add('is-space-pan');
      }
      return;
    }
    if (event.key === '+' || event.key === '=') {
      if (mod || !isActivatableControl(target)) {
        event.preventDefault();
        syncViewportMetrics();
        zoomAroundSpring(targetScaleForStep(1), vpWidth / 2, vpHeight / 2);
      }
      return;
    }
    if (event.key === '-' || event.key === '_') {
      if (mod || !isActivatableControl(target)) {
        event.preventDefault();
        syncViewportMetrics();
        zoomAroundSpring(targetScaleForStep(-1), vpWidth / 2, vpHeight / 2);
      }
      return;
    }
    if (event.key === '0' || (event.key === '!' && event.shiftKey)) {
      if (mod || !isActivatableControl(target)) {
        event.preventDefault();
        fitCanvas({animate:true});
      }
      return;
    }
    if (event.key === '1' && !mod && !event.altKey && !isActivatableControl(target)) {
      event.preventDefault();
      syncViewportMetrics();
      fitting = false;
      const wx = (vpWidth / 2 - cam.x) / cam.scale;
      const wy = (vpHeight / 2 - cam.y) / cam.scale;
      flyTo(vpWidth / 2 - wx, vpHeight / 2 - wy, 1, {animate:true});
      return;
    }
    if (mod || event.altKey) return;
    if (target !== viewport && target !== document.body && !viewport.contains(target) && (!isShadow || target !== rootNode.host)) return;
    if (isActivatableControl(target)) return;
    const stepSize = event.shiftKey ? 320 : 120;
    if (event.key === 'ArrowLeft') { event.preventDefault(); springPanBy(stepSize, 0); }
    else if (event.key === 'ArrowRight') { event.preventDefault(); springPanBy(-stepSize, 0); }
    else if (event.key === 'ArrowUp') { event.preventDefault(); springPanBy(0, stepSize); }
    else if (event.key === 'ArrowDown') { event.preventDefault(); springPanBy(0, -stepSize); }
  }, {signal});

  window.addEventListener('keyup', event => {
    if (event.code === 'Space' && spaceHeld) {
      spaceHeld = false;
      viewport.classList.remove('is-space-pan');
    }
  }, {signal});

  // ---------------------------------------------------------------------------
  // Detail Dialog Zoom + Drag-to-Pan
  // ---------------------------------------------------------------------------
  let detailZoom = 1, detailWidth = 0, detailPan = null;
  // cancelDetailPan moved to modules/detail-viewer.js
  // resetDetailZoom moved to modules/detail-viewer.js
  // zoomDetail moved to modules/detail-viewer.js
  listen(imageFrame, 'dblclick', event => {
    if (!dialog.open) return;
    zoomDetail(detailZoom > 1.05 ? 1 : 2, event.clientX, event.clientY);
  });
  // Detail card pointer gesture: pan when zoomed (>1x), or swipe-down-to-dismiss at 1x.
  let detailSwipe = null;
  listen(imageFrame, 'pointerdown', event => {
    if (!dialog.open || (event.pointerType === 'mouse' && event.button !== 0)) return;
    cancelDetailPan();
    detailSwipe = null;
    if (detailZoom > 1) {
      detailPan = {id:event.pointerId, x:event.clientX, y:event.clientY, left:imageFrame.scrollLeft, top:imageFrame.scrollTop, active:false};
    } else {
      detailSwipe = {id:event.pointerId, startX:event.clientX, startY:event.clientY, dy:0, t0:performance.now(), lastY:event.clientY, lastT:performance.now(), velY:0, active:false};
    }
  });
  listen(imageFrame, 'pointermove', event => {
    if (detailPan && detailPan.id === event.pointerId) {
      if (event.pointerType === 'mouse' && !(event.buttons & 1)) { cancelDetailPan(); return; }
      if (!detailPan.active && Math.hypot(event.clientX - detailPan.x, event.clientY - detailPan.y) < 3) return;
      detailPan.active = true;
      event.preventDefault();
      try { imageFrame.setPointerCapture(event.pointerId); } catch {}
      imageFrame.classList.add('is-panning');
      imageFrame.scrollLeft = detailPan.left - (event.clientX - detailPan.x);
      imageFrame.scrollTop = detailPan.top - (event.clientY - detailPan.y);
      return;
    }
    if (detailSwipe && detailSwipe.id === event.pointerId) {
      if (event.pointerType === 'mouse' && !(event.buttons & 1)) { detailSwipe = null; imageFrame.style.transform = ''; detailVeil.style.opacity = ''; return; }
      const dy = event.clientY - detailSwipe.startY;
      const dx = event.clientX - detailSwipe.startX;
      if (!detailSwipe.active) {
        if (dy < 8 || Math.abs(dx) > dy) return;
        detailSwipe.active = true;
        try { imageFrame.setPointerCapture(event.pointerId); } catch {}
      }
      event.preventDefault();
      const now = event.timeStamp || performance.now();
      const dt = Math.max(1, now - detailSwipe.lastT);
      detailSwipe.velY = 0.5 * ((event.clientY - detailSwipe.lastY) / dt) + 0.5 * detailSwipe.velY;
      detailSwipe.lastY = event.clientY; detailSwipe.lastT = now;
      detailSwipe.dy = Math.max(0, dy);
      const progress = clamp(detailSwipe.dy / 260, 0, 1);
      const sc = 1 - progress * 0.12;
      imageFrame.style.transform = `translate3d(0, ${detailSwipe.dy}px, 0) scale(${sc})`;
      detailVeil.style.opacity = String(1 - progress * 0.65);
    }
  });
  const endDetailPointer = event => {
    if (detailPan && detailPan.id === event.pointerId) { cancelDetailPan(); return; }
    if (!detailSwipe || detailSwipe.id !== event.pointerId) return;
    const s = detailSwipe;
    detailSwipe = null;
    if (imageFrame.hasPointerCapture(event.pointerId)) { try { imageFrame.releasePointerCapture(event.pointerId); } catch {} }
    if (!s.active) return;
    // Momentum-based dismissal: drag > 90px OR quick downward flick > 0.25 px/ms.
    if (s.dy > 90 || (s.dy > 24 && s.velY > 0.25)) {
      lastDetailRect = imageFrame.getBoundingClientRect();
      imageFrame.style.transform = '';
      detailVeil.style.opacity = '';
      closeDetail();
      return;
    }
    const fromTransform = imageFrame.style.transform || 'translate3d(0, 0, 0) scale(1)';
    const fromOpacity = detailVeil.style.opacity || '1';
    imageFrame.style.transform = '';
    detailVeil.style.opacity = '';
    if (!reducedMotion.matches) {
      imageFrame.animate([{transform:fromTransform}, {transform:'translate3d(0, 0, 0) scale(1)'}], {duration:240, easing:SPRING_SNAPPY});
      detailVeil.animate([{opacity:fromOpacity}, {opacity:'1'}], {duration:180, easing:EASE_OUT});
    }
  };
  listen(imageFrame, 'pointerup', endDetailPointer);
  listen(imageFrame, 'pointercancel', endDetailPointer);
  listen(imageFrame, 'lostpointercapture', endDetailPointer);

  // ---------------------------------------------------------------------------
  // Intelligent Wheel, Trackpad Pan, Detail Rotary Scrub & Pinch-Zoom Engine
  // ---------------------------------------------------------------------------
  // normalizeWheelDelta moved to modules/gesture-engine.js

  // zoomTarget moved to modules/gesture-engine.js

  let gesture = null;
  window.addEventListener('wheel', event => {
    skipActiveThemeTransition();
    const target = event.composedPath?.()[0] || event.target;
    const insideViewer = dialog.open ? dialog.contains(target) : (viewport.contains(target) || root.contains(target));
    if (!standalone && !insideViewer) return;
    if (event.ctrlKey || event.metaKey) {
      event.preventDefault();
      if (gesture) return;
      const [, dy] = normalizeWheelDelta(event);
      const discrete = event.deltaMode !== 0 || (Number.isInteger(event.deltaY) && Math.abs(event.deltaY) >= 50);
      const factor = Math.exp(-clamp(dy, -240, 240) * (discrete ? 0.0025 : 0.008));
      zoomTarget(factor, event.clientX, event.clientY, {smooth:discrete});
      return;
    }
    // While detail is open, scrolling over the left outline (or empty backdrop when not zoomed) spins the focus wheel.
    if (dialog.open) {
      const overWheel = outline.contains(target) || (detailZoom <= 1 && !imageFrame.contains(target));
      if (!overWheel) return;
      event.preventDefault();
      const [, dy] = normalizeWheelDelta(event);
      scrubWheelBy(dy / 46);
      return;
    }
    // Two-finger trackpad scroll / mouse wheel over the canvas pans infinitely.
    if (!viewport.contains(target)) return;
    event.preventDefault();
    syncViewportMetrics();
    stopMotion();
    fitting = false;
    let [dx, dy] = normalizeWheelDelta(event);
    if (event.shiftKey && dx === 0) { dx = dy; dy = 0; }
    const b = cameraBounds(cam.scale);
    const nextX = cam.x - dx;
    const nextY = cam.y - dy;
    cam.x = nextX < b.minX ? cam.x - dx * 0.25 : nextX > b.maxX ? cam.x - dx * 0.25 : nextX;
    cam.y = nextY < b.minY ? cam.y - dy * 0.25 : nextY > b.maxY ? cam.y - dy * 0.25 : nextY;
    cam.x = clamp(cam.x, b.minX - vpWidth * 0.35, b.maxX + vpWidth * 0.35);
    cam.y = clamp(cam.y, b.minY - vpHeight * 0.35, b.maxY + vpHeight * 0.35);
    commitCamera(false);
    scheduleWheelSettle();
  }, {passive:false, signal});

  // Safari reports trackpad pinch as gesture events rather than Ctrl + wheel.
  for (const type of ['gesturestart', 'gesturechange', 'gestureend']) window.addEventListener(type, event => {
    const target = event.composedPath?.()[0] || event.target;
    if (!standalone && !(dialog.open ? dialog.contains(target) : root.contains(target))) return;
    event.preventDefault();
    if (type === 'gestureend') gesture = null;
    else if (type === 'gesturestart') gesture = {open:dialog.open, scale:1};
    else if (gesture?.open === dialog.open) { zoomTarget(event.scale / gesture.scale, event.clientX, event.clientY); gesture.scale = event.scale; }
  }, {passive:false, signal});

  if (syncUrl) window.addEventListener('popstate', () => { applyLocation(); settleHistory(); }, {signal});
  rebuildView(); render();
  if (syncUrl) applyLocation(true);
  trackInitialLoad();

  // destroy moved to modules/lifecycle.js

  const whenAlive = fn => (...args) => { if (!signal.aborted) return fn(...args); };
  return {
    destroy,
    getSnapshot: () => ({theme, camera:{...cam}, graph:{width:view.width,height:view.height,nodeCount:view.nodes.length,edgeCount:view.edges.length,expandedBranchIds:[...expanded]},detailNodeId:detail.node?.id??null,paletteOpen,loading:!initialLoadSettled}),
    setTheme: whenAlive((next, opts) => setTheme(next, opts)),
    getTheme: () => theme,
    fit: whenAlive(opts => fitCanvas(opts)),
    focusNode: whenAlive((id, opts) => { const n = resolveNode(id); if (n) locateNode(n, opts); }),
    openDetail: whenAlive((id, opts) => { const n = resolveNode(id); if (n?.kind === 'screen') showDetail(n, triggerFor(n), opts); }),
    closeDetail: whenAlive(opts => closeDetail(opts)),
    expandBranch: whenAlive(id => { const b = (data.branches || []).find(item => item.id === id); if (b) toggleBranch(b, true); }),
    collapseBranch: whenAlive(id => { const b = (data.branches || []).find(item => item.id === id); if (b) toggleBranch(b, false); }),
  };
}
