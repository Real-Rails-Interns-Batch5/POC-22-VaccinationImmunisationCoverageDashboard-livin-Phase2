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

export const mockDashboardData: DashboardData = {
  title: "Vaccination & Immunisation Coverage Dashboard",
  subtitle: "Regional immunity intelligence for Gulf biosecurity readiness",
  summary: {
    overallCoverage: 91.8,
    highRiskRegions: 3,
    avgMissedDoses: 4.2,
    herdGap: 3.2,
  },
  insight: {
    whyItMatters:
      "Pilgrim seasons make Gulf vaccination intelligence a regional biosecurity priority — this shows coverage gaps before they become outbreak windows.",
    governance:
      "WHO/UNICEF estimates, Saudi MOH EPI, UAE HAAD, and CDC global data are blended into a single decision layer for public health coordinators.",
  },
  regions: [
    {
      id: "riyadh",
      name: "Riyadh",
      district: "Central",
      coverage: 92.4,
      lat: 24.7136,
      lng: 46.6753,
      missedDoses: 3.1,
      herdThreshold: 95,
      risk: "Watchlist",
      completionRate: 88,
      priority: "Catch-up push",
      cohortFocus: ["Children", "Pregnant", "Travelers"],
      vaccines: [
        { name: "BCG", value: 94 },
        { name: "MMR", value: 90 },
        { name: "Polio", value: 93 },
      ],
      coverageByYear: { "2022": 89.6, "2023": 91.1, "2024": 92.4 },
    },
    {
      id: "jeddah",
      name: "Jeddah",
      district: "Coastal",
      coverage: 87.8,
      lat: 21.4858,
      lng: 39.1925,
      missedDoses: 6.8,
      herdThreshold: 95,
      risk: "Critical",
      completionRate: 81,
      priority: "Mobile outreach",
      cohortFocus: ["Children", "Migrants"],
      vaccines: [
        { name: "BCG", value: 90 },
        { name: "MMR", value: 84 },
        { name: "Polio", value: 89 },
      ],
      coverageByYear: { "2022": 84.3, "2023": 86.1, "2024": 87.8 },
    },
    {
      id: "dubai",
      name: "Dubai",
      district: "Trade",
      coverage: 94.1,
      lat: 25.2048,
      lng: 55.2708,
      missedDoses: 2.1,
      herdThreshold: 95,
      risk: "Stable",
      completionRate: 92,
      priority: "Maintain",
      cohortFocus: ["Pregnant", "Travelers"],
      vaccines: [
        { name: "BCG", value: 96 },
        { name: "MMR", value: 93 },
        { name: "Polio", value: 95 },
      ],
      coverageByYear: { "2022": 92.1, "2023": 93.4, "2024": 94.1 },
    },
    {
      id: "doha",
      name: "Doha",
      district: "Capital",
      coverage: 90.7,
      lat: 25.2854,
      lng: 51.531,
      missedDoses: 4.4,
      herdThreshold: 95,
      risk: "Watchlist",
      completionRate: 86,
      priority: "School clinics",
      cohortFocus: ["Children", "Pregnant"],
      vaccines: [
        { name: "BCG", value: 92 },
        { name: "MMR", value: 89 },
        { name: "Polio", value: 91 },
      ],
      coverageByYear: { "2022": 88.4, "2023": 89.8, "2024": 90.7 },
    },
  ],
  timeline: [
    { year: "2022", coverage: 88.6, threshold: 95 },
    { year: "2023", coverage: 90.1, threshold: 95 },
    { year: "2024", coverage: 91.8, threshold: 95 },
  ],
  funnel: [
    { name: "BCG", value: 93, fill: "#FBBF24" },
    { name: "MMR", value: 88, fill: "#F59E0B" },
    { name: "Polio", value: 91, fill: "#F59E0B" },
  ],
  cohorts: [
    { name: "Children", coverage: 91, target: 95 },
    { name: "Pregnant", coverage: 87, target: 95 },
    { name: "Travelers", coverage: 84, target: 95 },
  ],
  districts: ["Central", "Coastal", "Trade", "Capital"],
  vaccines: ["BCG", "MMR", "Polio"],
  cohortsFilter: ["Children", "Pregnant", "Travelers", "Migrants"],
  years: ["2022", "2023", "2024"],
};