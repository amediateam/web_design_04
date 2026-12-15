export type Theme = 'light' | 'dark';
export interface ScreenVariant { src: string; width: number; height: number; lqip: number }
export interface JourneyScreen { title: string; platform: string; historical: boolean; versionLabel: string; variants: Record<Theme,ScreenVariant> }
export interface JourneyNode { id: string; kind: string; title: string; state?: string; screen?: string; x: number; y: number; width: number }
export interface JourneyEdge { from: string; to: string; points: number[][]; label?: string; labelAt?: number[]; tone?: string }
export interface JourneyBranch { hotspot?: [number,number,number,number]; id: string; from: string; title: string; action: string; bounds: {x:number;y:number;width:number;height:number}; nodes: JourneyNode[]; edges: JourneyEdge[] }
export interface JourneyData { schemaVersion: number; id: string; title: string; subtitle: string; install: string; repo: string; platform: string; screens: Record<string,JourneyScreen>; graph:{width:number;height:number;nodes:JourneyNode[];edges:JourneyEdge[]}; branches:JourneyBranch[]; nodeAliases:Record<string,string> }
export interface JourneyMotionOptions {animate?:boolean}
export interface JourneyThemeOptions extends JourneyMotionOptions {originEvent?:Event|null}
export interface JourneyCloseOptions extends JourneyMotionOptions {restore?:boolean}
export interface JourneyDetailOptions extends JourneyMotionOptions {fromWheel?:boolean;direction?:number}
export interface JourneyController { getSnapshot():import('./react/state-contracts').JourneySnapshot; destroy():void; getTheme():Theme; setTheme(theme:Theme,opts?:JourneyThemeOptions):void; fit(opts?:JourneyMotionOptions):void; focusNode(id:string,opts?:JourneyMotionOptions):void; openDetail(id:string,opts?:JourneyDetailOptions):void; closeDetail(opts?:JourneyCloseOptions):void; expandBranch(id:string):void; collapseBranch(id:string):void }
