"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { Activity, AlertTriangle, Download, RefreshCw, ShieldCheck, TrendingUp, Users, Info, X } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { DashboardData, RegionData } from "@/app/lib/mock-dashboard-data";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

const LeafletMap = dynamic(() => import("@/app/components/leaflet-map").then((mod) => mod.LeafletMap), { ssr: false });

function formatPercent(value: number) {
  return `${value.toFixed(1)}%`;
}

export function RealRailsDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [status, setStatus] = useState<"loading" | "live" | "error">("loading");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedVaccine, setSelectedVaccine] = useState("All");
  const [selectedCohort, setSelectedCohort] = useState("All");
  const [selectedDistrict, setSelectedDistrict] = useState("All");
  const [selectedYear, setSelectedYear] = useState("2024");

  const fetchData = async (signal?: AbortSignal) => {
    setStatus("loading");
    setErrorMsg(null);
    try {
      const response = await fetch(`${API_URL}/api/vaccination-data`, { cache: "no-store", signal });
      if (!response.ok) throw new Error(`Backend returned ${response.status}`);
      const payload = (await response.json()) as DashboardData;
      setData(payload);
      setStatus("live");
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setStatus("error");
      setErrorMsg(err instanceof Error ? err.message : "Failed to reach the backend");
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchData(controller.signal);
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  const [isOpen, setIsOpen] = useState(false);
  const [selectedRegion, setSelectedRegion] = useState<RegionData | null>(null);
  const [showInfoModal, setShowInfoModal] = useState(false);

  if (status === "error") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#021827] text-slate-100">
        <div className="rounded-2xl border border-red-800/40 bg-[#0B1117] px-6 py-5 text-sm text-red-300 text-center max-w-md">
          <AlertTriangle className="mx-auto h-8 w-8 text-red-400 mb-3" />
          <p className="font-semibold text-white mb-1">Backend Unreachable</p>
          <p className="text-slate-400 text-xs">{errorMsg ?? "Could not connect to the vaccination data API."}</p>
          <p className="text-slate-500 text-xs mt-2">Make sure the FastAPI backend is running at <code className="text-amber-300">{API_URL}</code></p>
        </div>
        <button onClick={() => fetchData()} className="flex items-center gap-2 rounded-full border border-slate-700 bg-transparent px-5 py-2.5 text-sm font-semibold text-amber-200 hover:bg-amber-500/10 transition">
          <RefreshCw className="h-4 w-4" /> Retry
        </button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#021827] text-slate-100">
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
    <div className="min-h-screen overflow-y-auto bg-[#0C0A04] text-slate-100">
      {/* Fullscreen map stage (hero) */}
      <section className="h-screen w-full relative z-0">
        <LeafletMap
          regions={visibleRegions}
          selectedYear={selectedYear}
          onMarkerClick={(region: RegionData) => {
            if (selectedRegion?.id === region.id && isOpen) {
              setIsOpen(false);
              setSelectedRegion(null);
            } else {
              setSelectedRegion(region);
              setIsOpen(true);
            }
          }}
          onPopupButtonClick={(region: RegionData) => {
            if (selectedRegion?.id === region.id && isOpen) {
              setIsOpen(false);
              setSelectedRegion(null);
            } else {
              setSelectedRegion(region);
              setIsOpen(true);
            }
          }}
        />
      </section>

      {/* Fixed top signature header */}
      <header className="fixed top-0 left-0 right-0 z-30 bg-slate-950/60 backdrop-blur-md flex justify-between items-center px-6 py-4">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-slate-400">INFOCREON INTERNSHIP</p>
          <h1 className="text-sm font-semibold text-white">Vaccination & Immunisation Coverage Dashboard</h1>
        </div>
          <div className="flex items-center gap-3">
            <div className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-sm text-emerald-300">● Live API</div>
            <div className="text-xs text-slate-400 px-2">Telemetry</div>
            <button aria-label="toggle panel" onClick={() => setIsOpen((s) => !s)} className="p-2 rounded-md hover:bg-slate-800/40">
              <X className="h-5 w-5 text-slate-200" />
            </button>
            <button aria-label="info" className="p-2 rounded-md hover:bg-slate-800/40" onClick={() => setShowInfoModal(true)}>
              <Info className="h-5 w-5 text-slate-200" />
            </button>
          </div>
      </header>

      {/* Single Intelligence slide-over panel */}
      <aside className={`fixed top-0 right-0 h-screen w-full md:w-[420px] z-50 bg-slate-950/95 backdrop-blur-xl border-l border-slate-800 shadow-2xl transition-transform duration-300 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="p-4 flex items-center justify-between border-b border-slate-800">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-amber-300">Intelligence Sidebar</p>
            <h3 className="mt-1 text-lg font-semibold text-white">Why this matters</h3>
          </div>
          <button onClick={() => setIsOpen(false)} className="p-2 rounded hover:bg-slate-800/40"><X className="h-5 w-5 text-slate-200" /></button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
          <p className="text-sm leading-6 text-slate-400">{data.insight.whyItMatters}</p>

          <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
            <div className="flex items-start gap-3">
              <div className="mt-1">
                <Activity className="h-5 w-5 text-amber-400" />
              </div>
              <div>
                <div className="text-sm font-semibold text-white">Key signal</div>
                <div className="text-sm text-slate-400 mt-1">{data.insight.keySignal ?? 'Coverage is rising but still below herd threshold across high-mobility corridors.'}</div>
              </div>
            </div>
          </div>

          <div className="mt-5">
            <h3 className="text-sm font-semibold text-white">Who controls the rail</h3>
            <p className="mt-2 text-sm text-slate-400">{data.insight.governance}</p>
          </div>

          <div className="mt-5">
            <h3 className="text-sm font-semibold text-white">Functional filters</h3>
            <div className="mt-3 flex flex-col gap-3">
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
          </div>

          <div className="mt-6">
            <button onClick={handleDownload} className="w-full rounded-full border border-slate-700 bg-transparent px-4 py-3 text-sm font-semibold text-amber-200 hover:bg-amber-500/8 flex items-center justify-center gap-2"> 
              <Download className="h-4 w-4" /> Download sample data
            </button>
          </div>
        </div>
      </aside>

      {/* Analytics grid layer below the map */}
      <main className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <ShieldCheck className="h-4 w-4 text-amber-400" /> coverage pulse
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
              <TrendingUp className="h-4 w-4 text-amber-400" /> missed-dose pressure
            </div>
            <p className="mt-2 text-2xl font-semibold text-white">{summary?.missedDoses.toFixed(1) ?? data.summary.avgMissedDoses.toFixed(1)}%</p>
          </div>
        </div>

        {/* Filters moved to Intelligence Sidebar */}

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
                  <Line type="monotone" dataKey="coverage" stroke="#FBBF24" strokeWidth={3} />
                  <Line type="monotone" dataKey="threshold" stroke="#F59E0B" strokeDasharray="5 5" />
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
                  <Bar dataKey="coverage" fill="#FBBF24" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">Missed-dose alert panel</h2>
              <Users className="h-4 w-4 text-amber-400" />
            </div>
            <div className="space-y-3">
              {visibleRegions.slice(0, 3).map((region) => (
                <div key={region.id} className="rounded-xl border border-slate-800 bg-[#021827] p-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-white">{region.name}</span>
                    <span className="text-amber-300">{(region.coverageByYear[selectedYear] ?? region.coverage).toFixed(1)}%</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{region.priority} • {region.risk}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Intelligence sidebar removed from page flow — slide-over is the single panel */}
      </main>
      {/* Developer metadata modal */}
      {showInfoModal && (
        <div className="fixed inset-0 z-40 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/60" onClick={() => setShowInfoModal(false)} />
          <div className="relative z-50 w-full max-w-lg overflow-hidden rounded-3xl border border-slate-800 bg-[#07121B] shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/80 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900/90 text-amber-300">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
                    <path d="M12 12c2.21 0 4-1.79 4-4S14.21 4 12 4 8 5.79 8 8s1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-white">Developer Signature</h3>
                  <p className="text-sm text-slate-400">Verified project author details</p>
                </div>
              </div>
              <button className="rounded-full p-2 text-slate-300 transition hover:bg-slate-800/60" onClick={() => setShowInfoModal(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 px-6 py-6 text-sm text-slate-300">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-xs uppercase tracking-[0.3em] text-slate-500">Architect</span>
                <span className="font-medium text-white">LIVIN LINSON</span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-xs uppercase tracking-[0.3em] text-slate-500">Batch</span>
                <span className="font-medium text-white">Batch 5 Interns</span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-xs uppercase tracking-[0.3em] text-slate-500">PoC ID</span>
                <span className="font-medium text-white">22</span>
              </div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-xs uppercase tracking-[0.3em] text-slate-500">GitHub</span>
                <span className="font-medium text-white">livin00</span>
              </div>
              <div className="flex items-start justify-between pt-3">
                <span className="text-xs uppercase tracking-[0.3em] text-slate-500">Stack</span>
                <span className="max-w-[60%] text-right font-medium text-white">Next.js, FastAPI, Tailwind CSS</span>
              </div>
            </div>

            <div className="border-t border-slate-800 bg-slate-950/80 px-6 py-4 text-center text-xs text-slate-500">
              © 2026 Infocreon Internship
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
