export type Theme = 'light' | 'dark';
export interface ScreenVariant { src: string; width: number; height: number; lqip: number }
export interface JourneyScreen { title: string; platform: string; historical: boolean; versionLabel: string; variants: Record<Theme,ScreenVariant> }
export interface JourneyNode { id: string; kind: string; title: string; state?: string; screen?: string; x: number; y: number; width: number }
export interface JourneyEdge { from: string; to: string; points: number[][]; label?: string; labelAt?: number[]; tone?: string }
export interface JourneyBranch { hotspot?: [number,number,number,number]; id: string; from: string; title: string; action: string; bounds: {x:number;y:number;width:number;height:number}; nodes: JourneyNode[]; edges: JourneyEdge[] }
export interface JourneyData { schemaVersion: number; id: string; title: string; subtitle: string; install: string; repo: string; platform: string; screens: Record<string,JourneyScreen>; graph:{width:number;height:number;nodes:JourneyNode[];edges:JourneyEdge[]}; branches:JourneyBranch[]; nodeAliases:Record<string,string> }
export interface JourneyController { getSnapshot():import('./react/state-contracts').JourneySnapshot; destroy():void; getTheme():Theme; setTheme(theme:Theme,opts?:unknown):void; fit(opts?:unknown):void; focusNode(id:string,opts?:unknown):void; openDetail(id:string,opts?:unknown):void; closeDetail(opts?:unknown):void; expandBranch(id:string):void; collapseBranch(id:string):void }
