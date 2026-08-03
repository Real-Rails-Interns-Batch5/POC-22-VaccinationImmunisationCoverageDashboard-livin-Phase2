export interface RegionData {
  id: string;
  name: string;
  district: string;
  coverage: number;
  lat: number;
  lng: number;
  missedDoses: number;
  herdThreshold: number;
  risk: string;
  completionRate: number;
  priority: string;
  cohortFocus: string[];
  vaccines: Array<{ name: string; value: number }>;
  coverageByYear: Record<string, number>;
}

export interface DashboardData {
  title: string;
  subtitle: string;
  summary: {
    overallCoverage: number;
    highRiskRegions: number;
    avgMissedDoses: number;
    herdGap: number;
  };
  insight: {
    whyItMatters: string;
    governance: string;
    keySignal?: string;
  };
  regions: RegionData[];
  timeline: Array<{ year: string; coverage: number; threshold: number }>;
  funnel: Array<{ name: string; value: number; fill: string }>;
  cohorts: Array<{ name: string; coverage: number; target: number }>;
  districts: string[];
  vaccines: string[];
  cohortsFilter: string[];
  years: string[];
}

// Mock data has been removed — all data is fetched from the backend API.