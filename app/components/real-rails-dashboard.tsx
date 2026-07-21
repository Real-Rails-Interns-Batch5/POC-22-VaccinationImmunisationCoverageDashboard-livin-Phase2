"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { Activity, AlertTriangle, Download, ShieldCheck, TrendingUp, Users } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { DashboardData, RegionData } from "@/app/lib/mock-dashboard-data";
import { mockDashboardData } from "@/app/lib/mock-dashboard-data";

const LeafletMap = dynamic(() => import("@/app/components/leaflet-map").then((mod) => mod.LeafletMap), { ssr: false });

function formatPercent(value: number) {
  return `${value.toFixed(1)}%`;
}

export function RealRailsDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [status, setStatus] = useState<"loading" | "live" | "fallback">("loading");
  const [selectedVaccine, setSelectedVaccine] = useState("All");
  const [selectedCohort, setSelectedCohort] = useState("All");
  const [selectedDistrict, setSelectedDistrict] = useState("All");
  const [selectedYear, setSelectedYear] = useState("2024");

  useEffect(() => {
    let active = true;

    const loadData = async () => {
      try {
        const response = await fetch("http://127.0.0.1:8000/api/vaccination-data", { cache: "no-store" });
        if (!response.ok) throw new Error("Backend unavailable");
        const payload = (await response.json()) as DashboardData;
        if (active) {
          setData(payload);
          setStatus("live");
        }
      } catch {
        if (active) {
          setData(mockDashboardData);
          setStatus("fallback");
        }
      }
    };

    loadData();
    return () => {
      active = false;
    };
  }, []);

  const visibleRegions = useMemo(() => {
    if (!data) return [] as RegionData[];
    return data.regions.filter((region) => {
      const districtMatch = selectedDistrict === "All" || region.district === selectedDistrict;
      const vaccineMatch = selectedVaccine === "All" || region.vaccines.some((vaccine) => vaccine.name === selectedVaccine);
      const cohortMatch = selectedCohort === "All" || region.cohortFocus.includes(selectedCohort);
      return districtMatch && vaccineMatch && cohortMatch;
    });
  }, [data, selectedDistrict, selectedCohort, selectedVaccine]);

  const visibleTimeline = useMemo(() => {
    if (!data) return [];
    return data.timeline.map((item) => ({ ...item, coverage: item.year === selectedYear ? item.coverage : item.coverage }));
  }, [data, selectedYear]);

  const visibleFunnel = useMemo(() => {
    if (!data) return [];
    return data.funnel.filter((item) => selectedVaccine === "All" || item.name === selectedVaccine);
  }, [data, selectedVaccine]);

  const visibleCohorts = useMemo(() => {
    if (!data) return [];
    return data.cohorts.filter((item) => selectedCohort === "All" || item.name === selectedCohort);
  }, [data, selectedCohort]);

  const summary = useMemo(() => {
    if (!data) return null;
    const totalCoverage = visibleRegions.reduce((acc, region) => acc + (region.coverageByYear[selectedYear] ?? region.coverage), 0) / Math.max(visibleRegions.length, 1);
    return {
      coverage: totalCoverage,
      risk: visibleRegions.filter((region) => (region.coverageByYear[selectedYear] ?? region.coverage) < 90).length,
      missedDoses: visibleRegions.reduce((acc, region) => acc + region.missedDoses, 0) / Math.max(visibleRegions.length, 1),
    };
  }, [data, selectedYear, visibleRegions]);

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#030712] text-slate-100">
        <div className="rounded-2xl border border-slate-800 bg-[#0B1117] px-6 py-5 text-sm text-slate-300">Loading vaccination intelligence…</div>
      </div>
    );
  }

  const handleDownload = () => {
    const payload = JSON.stringify(data, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "vaccination-sample-data.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 lg:flex-row lg:px-6 lg:py-6">
        <main className="flex-1 rounded-3xl border border-slate-800 bg-[#0B1117]/95 p-4 shadow-[0_0_45px_rgba(56,189,248,0.12)] lg:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-cyan-400">Real Rails Intelligence</p>
              <h1 className="text-2xl font-semibold text-white">{data.title}</h1>
              <p className="text-sm text-slate-400">{data.subtitle}</p>
            </div>
            <div className="rounded-full border border-cyan-500/40 bg-cyan-500/10 px-3 py-1 text-sm text-cyan-300">
              {status === "live" ? "Live API • enriched" : "Mock fallback • demo ready"}
            </div>
          </div>

          <div className="mb-4 grid gap-3 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <ShieldCheck className="h-4 w-4 text-cyan-400" /> coverage pulse
              </div>
              <p className="mt-2 text-2xl font-semibold text-white">{formatPercent(summary?.coverage ?? data.summary.overallCoverage)}</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <AlertTriangle className="h-4 w-4 text-amber-400" /> high-risk clusters
              </div>
              <p className="mt-2 text-2xl font-semibold text-white">{summary?.risk ?? data.summary.highRiskRegions}</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <TrendingUp className="h-4 w-4 text-indigo-400" /> missed-dose pressure
              </div>
              <p className="mt-2 text-2xl font-semibold text-white">{summary?.missedDoses.toFixed(1) ?? data.summary.avgMissedDoses.toFixed(1)}%</p>
            </div>
          </div>

          <div className="mb-4 flex flex-wrap gap-2">
            <select className="rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-sm text-slate-200" value={selectedDistrict} onChange={(event) => setSelectedDistrict(event.target.value)}>
              <option value="All">All districts</option>
              {data.districts.map((district) => (
                <option key={district} value={district}>{district}</option>
              ))}
            </select>
            <select className="rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-sm text-slate-200" value={selectedVaccine} onChange={(event) => setSelectedVaccine(event.target.value)}>
              <option value="All">All vaccines</option>
              {data.vaccines.map((vaccine) => (
                <option key={vaccine} value={vaccine}>{vaccine}</option>
              ))}
            </select>
            <select className="rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-sm text-slate-200" value={selectedCohort} onChange={(event) => setSelectedCohort(event.target.value)}>
              <option value="All">All cohorts</option>
              {data.cohortsFilter.map((cohort) => (
                <option key={cohort} value={cohort}>{cohort}</option>
              ))}
            </select>
            <select className="rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-sm text-slate-200" value={selectedYear} onChange={(event) => setSelectedYear(event.target.value)}>
              {data.years.map((year) => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>

          <div className="mb-4">
            <LeafletMap regions={visibleRegions} selectedYear={selectedYear} />
          </div>

          <div className="grid gap-4 xl:grid-cols-2">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white">Coverage trend vs herd threshold</h2>
                <span className="text-xs text-slate-400">{selectedYear} snapshot</span>
              </div>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={visibleTimeline}>
                    <CartesianGrid stroke="#1F2937" vertical={false} />
                    <XAxis dataKey="year" stroke="#94A3B8" />
                    <YAxis stroke="#94A3B8" domain={[80, 100]} />
                    <Tooltip />
                    <Line type="monotone" dataKey="coverage" stroke="#38BDF8" strokeWidth={3} />
                    <Line type="monotone" dataKey="threshold" stroke="#818CF8" strokeDasharray="5 5" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white">Vaccine completion funnel</h2>
                <span className="text-xs text-slate-400">completion by dose</span>
              </div>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={visibleFunnel} dataKey="value" nameKey="name" innerRadius={50} outerRadius={90} paddingAngle={3}>
                      {visibleFunnel.map((entry) => (
                        <Cell key={entry.name} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="mt-4 grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white">Catch-up cohort performance</h2>
                <span className="text-xs text-slate-400">coverage vs target</span>
              </div>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={visibleCohorts}>
                    <CartesianGrid stroke="#1F2937" vertical={false} />
                    <XAxis dataKey="name" stroke="#94A3B8" />
                    <YAxis stroke="#94A3B8" domain={[0, 100]} />
                    <Tooltip />
                    <Bar dataKey="coverage" fill="#38BDF8" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white">Missed-dose alert panel</h2>
                <Users className="h-4 w-4 text-cyan-400" />
              </div>
              <div className="space-y-3">
                {visibleRegions.slice(0, 3).map((region) => (
                  <div key={region.id} className="rounded-xl border border-slate-800 bg-[#030712] p-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-white">{region.name}</span>
                      <span className="text-cyan-300">{(region.coverageByYear[selectedYear] ?? region.coverage).toFixed(1)}%</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{region.priority} • {region.risk}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>

        <aside className="w-full rounded-3xl border border-slate-800 bg-[#0B1117]/95 p-4 shadow-[0_0_35px_rgba(129,140,248,0.10)] lg:w-[30%] lg:p-5">
          <div className="space-y-4">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-indigo-400">Intelligence Sidebar</p>
              <h2 className="mt-1 text-xl font-semibold text-white">Why this matters</h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">{data.insight.whyItMatters}</p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Activity className="h-4 w-4 text-cyan-400" /> Key signal
              </div>
              <p className="mt-2 text-sm text-slate-400">Coverage is rising but still below herd threshold across high-mobility corridors.</p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white">Who controls the rail</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">{data.insight.governance}</p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white">Functional filters</h3>
              <p className="mt-2 text-sm text-slate-400">Use district, vaccine, and cohort filters to pinpoint the gap before it widens.</p>
            </div>

            <button onClick={handleDownload} className="flex w-full items-center justify-center gap-2 rounded-2xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-3 text-sm font-medium text-cyan-200 transition hover:bg-cyan-500/20">
              <Download className="h-4 w-4" /> Download sample data
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
