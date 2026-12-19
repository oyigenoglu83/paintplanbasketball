import type {
  AthleticWorkout,
  DiagramMap,
  DrillItem,
  GameItem,
  PaintPlanDataset,
  SoloDrill,
} from '../types/paintplan';

export const DATA_ENDPOINTS = {
  drills: './data/drills.json',
  games: './data/games.json',
  athleticWorkouts: './data/athletic_workouts.json',
  soloDrills: './data/solo_drills.json',
  diagrams: './data/diagrams.json',
} as const;

export const SSOT_COUNTS = {
  coachDrills: 672,
  coachGames: 120,
  coachAthleticWorkouts: 208,
  coachTotal: 1000,
  soloDrills: 100,
  soloRoutines: 9,
  readyTemplates: 37,
  diagrams: 792,
} as const;

type FetchLike = (input: string) => Promise<{
  ok: boolean;
  status: number;
  json: () => Promise<unknown>;
}>;

async function fetchJson<T>(url: string, fetcher: FetchLike): Promise<T> {
  const response = await fetcher(url);
  if (!response.ok) {
    throw new Error(`Failed to load ${url} (HTTP ${response.status})`);
  }
  return (await response.json()) as T;
}

export function validateDatasetCounts(dataset: PaintPlanDataset): {
  valid: boolean;
  coachTotal: number;
  diagramCount: number;
  mismatches: string[];
} {
  const coachTotal =
    dataset.drills.length + dataset.games.length + dataset.athleticWorkouts.length;
  const diagramCount = Object.keys(dataset.diagrams).length;
  const mismatches: string[] = [];

  if (dataset.drills.length !== SSOT_COUNTS.coachDrills) {
    mismatches.push(`drills: expected ${SSOT_COUNTS.coachDrills}, got ${dataset.drills.length}`);
  }
  if (dataset.games.length !== SSOT_COUNTS.coachGames) {
    mismatches.push(`games: expected ${SSOT_COUNTS.coachGames}, got ${dataset.games.length}`);
  }
  if (dataset.athleticWorkouts.length !== SSOT_COUNTS.coachAthleticWorkouts) {
    mismatches.push(
      `athleticWorkouts: expected ${SSOT_COUNTS.coachAthleticWorkouts}, got ${dataset.athleticWorkouts.length}`,
    );
  }
  if (dataset.soloDrills.length !== SSOT_COUNTS.soloDrills) {
    mismatches.push(`soloDrills: expected ${SSOT_COUNTS.soloDrills}, got ${dataset.soloDrills.length}`);
  }
  if (diagramCount !== SSOT_COUNTS.diagrams) {
    mismatches.push(`diagrams: expected ${SSOT_COUNTS.diagrams}, got ${diagramCount}`);
  }

  return {
    valid: mismatches.length === 0,
    coachTotal,
    diagramCount,
    mismatches,
  };
}

export async function loadPaintPlanDataset(
  fetcher: FetchLike = globalThis.fetch.bind(globalThis),
): Promise<PaintPlanDataset> {
  const [drills, games, athleticWorkouts, soloDrills, diagrams] = await Promise.all([
    fetchJson<DrillItem[]>(DATA_ENDPOINTS.drills, fetcher),
    fetchJson<GameItem[]>(DATA_ENDPOINTS.games, fetcher),
    fetchJson<AthleticWorkout[]>(DATA_ENDPOINTS.athleticWorkouts, fetcher),
    fetchJson<SoloDrill[]>(DATA_ENDPOINTS.soloDrills, fetcher),
    fetchJson<DiagramMap>(DATA_ENDPOINTS.diagrams, fetcher),
  ]);

  return { drills, games, athleticWorkouts, soloDrills, diagrams };
}
