export type Locale = 'tr' | 'en';
export type AppMode = 'coach' | 'solo';

export interface LocalizedText {
  tr: string;
  en: string;
}

export interface LocalizedStringList {
  tr: string[];
  en: string[];
}

export interface BaseActivity {
  id: string;
  kind: string;
  cat: string;
  age?: string;
  ages: string[];
  duration: number;
  players: string;
  court: string;
  pro: boolean;
  title: LocalizedText;
  equip: LocalizedText;
  setup: LocalizedText;
  rules: LocalizedText;
  outcomes: LocalizedStringList | LocalizedText;
  cues: LocalizedStringList | LocalizedText;
  prog: LocalizedText;
}

export interface DrillItem extends BaseActivity {
  kind: 'drill';
  diagramId: string;
  format?: string;
}

export interface GameItem extends BaseActivity {
  kind: 'game';
  focus?: string;
  diagramId: string;
}

export interface AthleticWorkout extends BaseActivity {
  kind: 'athletic';
  pillar: string;
  diagramSource?: string;
}

export interface SoloDrill extends BaseActivity {
  kind: 'solo';
  env: string;
  focus: string;
  reps?: LocalizedText | string;
  ballSize?: LocalizedText | string;
  parentCheck?: LocalizedText | string;
  diagram?: string;
  equipType?: string;
}

export interface CourtPoint {
  l?: string;
  x: number;
  y: number;
  ball?: boolean;
}

export interface CourtAction {
  type: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  step?: number;
}

export interface CourtDiagram {
  players?: CourtPoint[];
  defenders?: CourtPoint[];
  cones?: CourtPoint[];
  looseBalls?: CourtPoint[];
  coach?: CourtPoint[];
  actions?: CourtAction[];
}

export type DiagramMap = Record<string, CourtDiagram>;

export interface PaintPlanDataset {
  drills: DrillItem[];
  games: GameItem[];
  athleticWorkouts: AthleticWorkout[];
  soloDrills: SoloDrill[];
  diagrams: DiagramMap;
}

export interface LegalConsentState {
  termsAccepted: boolean;
  privacyAccepted: boolean;
  youthSafetyAccepted: boolean;
}
