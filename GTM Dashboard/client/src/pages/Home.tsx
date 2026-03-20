/**
 * GTM Research Dashboard - Intelligence Command Center
 * Design: Corporate Dark with asymmetric sidebar layout
 * Colors: Slate sidebar (#1A1F2E), warm white content area
 * Typography: Space Grotesk (headers) + Inter (body) + JetBrains Mono (data)
 * Tiers: TIER 1 (amber/red), TIER 2 (blue), TIER 3 (slate)
 */

import { useState, useMemo } from "react";
import { companies, stats, sectorGroups, macroregions, tiers, type Company, type Tier } from "@/data/companies";
import {
  BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer,
  XAxis, YAxis, Tooltip, Legend, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis
} from "recharts";
import {
  Search, Filter, TrendingUp, Users, Megaphone, Building2,
  ChevronRight, ExternalLink, Award, MapPin, BarChart2,
  Table2, Activity, X, CheckCircle2, AlertCircle, MinusCircle,
  Linkedin, Globe, Star
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

// ── Tier config ──────────────────────────────────────────────────────────────
const TIER_CONFIG = {
  "TIER 1 - ACTIVE": {
    label: "TIER 1",
    sublabel: "Active",
    color: "#F59E0B",
    bg: "bg-amber-50",
    border: "border-amber-200",
    text: "text-amber-700",
    dot: "bg-amber-500",
    icon: CheckCircle2,
    chartColor: "#F59E0B",
  },
  "TIER 2 - POTENTIAL": {
    label: "TIER 2",
    sublabel: "Potential",
    color: "#3B82F6",
    bg: "bg-blue-50",
    border: "border-blue-200",
    text: "text-blue-700",
    dot: "bg-blue-500",
    icon: AlertCircle,
    chartColor: "#3B82F6",
  },
  "TIER 3 - COLD": {
    label: "TIER 3",
    sublabel: "Cold",
    color: "#94A3B8",
    bg: "bg-slate-50",
    border: "border-slate-200",
    text: "text-slate-500",
    dot: "bg-slate-400",
    icon: MinusCircle,
    chartColor: "#94A3B8",
  },
};

const SECTOR_COLORS: Record<string, string> = {
  "Tecnologia": "#6366F1",
  "Industrial": "#0EA5E9",
  "Saúde": "#10B981",
  "Agro": "#84CC16",
  "Educação": "#F59E0B",
};

// ── Sub-components ────────────────────────────────────────────────────────────

function TierBadge({ tier }: { tier: Tier }) {
  const cfg = TIER_CONFIG[tier];
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold ${cfg.bg} ${cfg.border} ${cfg.text} border`}>
      <Icon size={10} />
      {cfg.label}
    </span>
  );
}

function ActiveDot({ active }: { active: boolean }) {
  if (!active) return <span className="inline-block w-2 h-2 rounded-full bg-slate-300" />;
  return (
    <span className="relative inline-flex">
      <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 pulse-dot" />
    </span>
  );
}

function MaturityBar({ score }: { score: number }) {
  const color = score >= 70 ? "#10B981" : score >= 40 ? "#F59E0B" : "#94A3B8";
  return (
    <div className="flex items-center gap-2">
      <div className="maturity-bar w-16">
        <div className="maturity-bar-fill" style={{ width: `${score}%`, background: color }} />
      </div>
      <span className="text-xs font-mono text-slate-500">{score}</span>
    </div>
  );
}

function KPICard({ label, value, sub, color, icon: Icon }: {
  label: string; value: number | string; sub?: string; color: string; icon: React.ElementType
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5 flex items-start gap-4 hover:shadow-md transition-shadow">
      <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: `${color}18` }}>
        <Icon size={20} style={{ color }} />
      </div>
      <div>
        <div className="text-2xl font-bold font-display" style={{ color }}>{value}</div>
        <div className="text-sm font-medium text-slate-700">{label}</div>
        {sub && <div className="text-xs text-slate-400 mt-0.5">{sub}</div>}
      </div>
    </div>
  );
}

function CompanyModal({ company, onClose }: { company: Company; onClose: () => void }) {
  const cfg = TIER_CONFIG[company.tier];
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-xl flex items-center gap-3">
            <span>{company.brand_name}</span>
            <TierBadge tier={company.tier} />
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          {/* CNPJ / Razão Social */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-50 rounded-lg p-3">
              <div className="text-xs text-slate-400 mb-1">CNPJ</div>
              <div className="font-mono text-sm font-medium">{company.cnpj}</div>
            </div>
            <div className="bg-slate-50 rounded-lg p-3">
              <div className="text-xs text-slate-400 mb-1">Razão Social</div>
              <div className="text-sm font-medium leading-tight">{company.razao_social}</div>
            </div>
          </div>

          {/* Location / Sector */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-slate-50 rounded-lg p-3">
              <div className="text-xs text-slate-400 mb-1 flex items-center gap-1"><MapPin size={10} />Cidade</div>
              <div className="text-sm font-medium">{company.city}</div>
            </div>
            <div className="bg-slate-50 rounded-lg p-3">
              <div className="text-xs text-slate-400 mb-1">Macrorregião</div>
              <div className="text-sm font-medium">{company.macroregion}</div>
            </div>
            <div className="bg-slate-50 rounded-lg p-3">
              <div className="text-xs text-slate-400 mb-1">Setor</div>
              <div className="text-sm font-medium">{company.sector_group}</div>
            </div>
          </div>

          {/* Active Ads */}
          <div className={`rounded-lg p-4 border ${company.active_ads === "Y" ? "bg-emerald-50 border-emerald-200" : "bg-slate-50 border-slate-200"}`}>
            <div className="flex items-center gap-2 mb-1">
              <ActiveDot active={company.active_ads === "Y"} />
              <span className={`text-sm font-semibold ${company.active_ads === "Y" ? "text-emerald-700" : "text-slate-500"}`}>
                {company.active_ads === "Y" ? "Anúncios Ativos Confirmados" : "Sem Anúncios Ativos Identificados"}
              </span>
            </div>
            <div className="text-xs text-slate-500">{company.ads_platform}</div>
          </div>

          {/* B2B Signal */}
          <div className="bg-slate-50 rounded-lg p-4">
            <div className="text-xs text-slate-400 mb-2 font-medium uppercase tracking-wide">Principal Sinal B2B</div>
            <div className="text-sm text-slate-700">{company.top_b2b_signal}</div>
          </div>

          {/* Marketing */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-50 rounded-lg p-3">
              <div className="text-xs text-slate-400 mb-1">Equipe de Marketing</div>
              <div className="text-sm font-medium">{company.marketing_team_size}</div>
            </div>
            <div className="bg-slate-50 rounded-lg p-3">
              <div className="text-xs text-slate-400 mb-1">Score de Maturidade</div>
              <MaturityBar score={company.marketing_score} />
            </div>
          </div>

          {/* GPTW / Trade Show */}
          <div className="grid grid-cols-2 gap-3">
            <div className={`rounded-lg p-3 border ${company.gptw ? "bg-amber-50 border-amber-200" : "bg-slate-50 border-slate-200"}`}>
              <div className="text-xs text-slate-400 mb-1 flex items-center gap-1"><Award size={10} />GPTW</div>
              <div className={`text-sm font-medium ${company.gptw ? "text-amber-700" : "text-slate-500"}`}>
                {company.gptw ? "✓ Certificado" : "Não identificado"}
              </div>
            </div>
            <div className="bg-slate-50 rounded-lg p-3">
              <div className="text-xs text-slate-400 mb-1">Feiras</div>
              <div className="text-sm font-medium">{company.trade_show}</div>
            </div>
          </div>

          {/* Links */}
          <div className="flex gap-2 flex-wrap">
            {company.linkedin_url !== "N/A" && (
              <a href={company.linkedin_url} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                  <Linkedin size={12} />LinkedIn
                </Button>
              </a>
            )}
            {company.highest_mkt_contact !== "N/A" && (
              <a href={company.highest_mkt_contact} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                  <Users size={12} />Contato Marketing
                </Button>
              </a>
            )}
          </div>

          {/* Notes */}
          <div className="bg-blue-50 border border-blue-100 rounded-lg p-3">
            <div className="text-xs text-blue-400 mb-1 font-medium">Notas do Pesquisador</div>
            <div className="text-sm text-blue-800">{company.notes}</div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ── Charts ────────────────────────────────────────────────────────────────────

function TierDistributionChart() {
  const data = [
    { name: "TIER 1\nActive", value: stats.tier1, color: "#F59E0B" },
    { name: "TIER 2\nPotential", value: stats.tier2, color: "#3B82F6" },
    { name: "TIER 3\nCold", value: stats.tier3, color: "#CBD5E1" },
  ];
  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
      <h3 className="font-display font-semibold text-slate-800 mb-4 text-sm">Distribuição por Tier</h3>
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
            {data.map((entry, i) => <Cell key={i} fill={entry.color} />)}
          </Pie>
          <Tooltip formatter={(v: number) => [`${v} empresas`, ""]} />
        </PieChart>
      </ResponsiveContainer>
      <div className="flex justify-center gap-4 mt-2">
        {data.map((d) => (
          <div key={d.name} className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
            <span className="text-xs text-slate-500">{d.name.replace("\n", " ")} ({d.value})</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function SectorChart({ filtered }: { filtered: Company[] }) {
  const data = Object.entries(
    filtered.reduce((acc, c) => {
      acc[c.sector_group] = (acc[c.sector_group] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, count]) => ({ name, count, color: SECTOR_COLORS[name] || "#94A3B8" }))
    .sort((a, b) => b.count - a.count);

  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
      <h3 className="font-display font-semibold text-slate-800 mb-4 text-sm">Empresas por Setor</h3>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} layout="vertical" margin={{ left: 10, right: 20 }}>
          <XAxis type="number" tick={{ fontSize: 11 }} />
          <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={70} />
          <Tooltip formatter={(v: number) => [`${v} empresas`, ""]} />
          <Bar dataKey="count" radius={[0, 4, 4, 0]}>
            {data.map((entry, i) => <Cell key={i} fill={entry.color} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function MacroregionChart({ filtered }: { filtered: Company[] }) {
  const data = Object.entries(
    filtered.reduce((acc, c) => {
      acc[c.macroregion] = (acc[c.macroregion] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
      <h3 className="font-display font-semibold text-slate-800 mb-4 text-sm">Distribuição por Macrorregião</h3>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} margin={{ left: 0, right: 20 }}>
          <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-30} textAnchor="end" height={50} />
          <YAxis tick={{ fontSize: 11 }} />
          <Tooltip formatter={(v: number) => [`${v} empresas`, ""]} />
          <Bar dataKey="count" fill="#6366F1" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function AdsActivityChart({ filtered }: { filtered: Company[] }) {
  const byTier = tiers.map(tier => {
    const group = filtered.filter(c => c.tier === tier);
    return {
      tier: TIER_CONFIG[tier].label,
      "Com Anúncios": group.filter(c => c.active_ads === "Y").length,
      "Sem Anúncios": group.filter(c => c.active_ads === "N").length,
    };
  });
  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
      <h3 className="font-display font-semibold text-slate-800 mb-4 text-sm">Anúncios Ativos por Tier</h3>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={byTier}>
          <XAxis dataKey="tier" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 11 }} />
          <Tooltip />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Bar dataKey="Com Anúncios" fill="#10B981" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Sem Anúncios" fill="#E2E8F0" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────

type View = "table" | "charts";

export default function Home() {
  const [view, setView] = useState<View>("table");
  const [search, setSearch] = useState("");
  const [selectedTier, setSelectedTier] = useState<Tier | "all">("all");
  const [selectedSector, setSelectedSector] = useState<string>("all");
  const [selectedRegion, setSelectedRegion] = useState<string>("all");
  const [selectedAds, setSelectedAds] = useState<"all" | "Y" | "N">("all");
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);

  const filtered = useMemo(() => {
    return companies.filter(c => {
      const q = search.toLowerCase();
      const matchSearch = !q ||
        c.brand_name.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.cnpj.includes(q) ||
        c.sector.toLowerCase().includes(q) ||
        c.razao_social.toLowerCase().includes(q);
      const matchTier = selectedTier === "all" || c.tier === selectedTier;
      const matchSector = selectedSector === "all" || c.sector_group === selectedSector;
      const matchRegion = selectedRegion === "all" || c.macroregion === selectedRegion;
      const matchAds = selectedAds === "all" || c.active_ads === selectedAds;
      return matchSearch && matchTier && matchSector && matchRegion && matchAds;
    });
  }, [search, selectedTier, selectedSector, selectedRegion, selectedAds]);

  const hasFilters = selectedTier !== "all" || selectedSector !== "all" || selectedRegion !== "all" || selectedAds !== "all" || search;

  function clearFilters() {
    setSearch("");
    setSelectedTier("all");
    setSelectedSector("all");
    setSelectedRegion("all");
    setSelectedAds("all");
  }

  return (
    <div className="min-h-screen flex" style={{ background: "#F8F9FB" }}>
      {/* ── Sidebar ── */}
      <aside className="w-60 flex-shrink-0 flex flex-col" style={{ background: "#1A1F2E" }}>
        {/* Logo */}
        <div className="px-5 py-6 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center">
              <Activity size={16} className="text-white" />
            </div>
            <div>
              <div className="text-white font-display font-bold text-sm leading-tight">GTM Research</div>
              <div className="text-white/40 text-xs">Interior SP · 2026</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          <button
            onClick={() => setView("table")}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${view === "table" ? "bg-white/10 text-white font-medium" : "text-white/50 hover:text-white/80 hover:bg-white/5"}`}
          >
            <Table2 size={15} />
            Tabela de Empresas
          </button>
          <button
            onClick={() => setView("charts")}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${view === "charts" ? "bg-white/10 text-white font-medium" : "text-white/50 hover:text-white/80 hover:bg-white/5"}`}
          >
            <BarChart2 size={15} />
            Gráficos & Análise
          </button>
        </nav>

        {/* Filters */}
        <div className="px-3 pb-4 space-y-3 border-t border-white/10 pt-4">
          <div className="text-white/30 text-xs font-semibold uppercase tracking-widest px-2">Filtros</div>

          {/* Tier filter */}
          <div>
            <div className="text-white/40 text-xs px-2 mb-1.5">Tier</div>
            <div className="space-y-0.5">
              {(["all", ...tiers] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setSelectedTier(t)}
                  className={`w-full text-left px-3 py-1.5 rounded text-xs transition-colors ${selectedTier === t ? "bg-white/15 text-white font-medium" : "text-white/40 hover:text-white/70 hover:bg-white/5"}`}
                >
                  {t === "all" ? "Todos os Tiers" : TIER_CONFIG[t].label + " — " + TIER_CONFIG[t].sublabel}
                </button>
              ))}
            </div>
          </div>

          {/* Sector filter */}
          <div>
            <div className="text-white/40 text-xs px-2 mb-1.5">Setor</div>
            <select
              value={selectedSector}
              onChange={e => setSelectedSector(e.target.value)}
              className="w-full bg-white/10 text-white/70 text-xs rounded px-2 py-1.5 border border-white/10 focus:outline-none"
            >
              <option value="all">Todos os Setores</option>
              {sectorGroups.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          {/* Ads filter */}
          <div>
            <div className="text-white/40 text-xs px-2 mb-1.5">Anúncios Ativos</div>
            <div className="flex gap-1">
              {(["all", "Y", "N"] as const).map(v => (
                <button
                  key={v}
                  onClick={() => setSelectedAds(v)}
                  className={`flex-1 py-1 rounded text-xs transition-colors ${selectedAds === v ? "bg-white/20 text-white font-medium" : "text-white/40 hover:text-white/70"}`}
                >
                  {v === "all" ? "Todos" : v === "Y" ? "Sim" : "Não"}
                </button>
              ))}
            </div>
          </div>

          {hasFilters && (
            <button onClick={clearFilters} className="w-full flex items-center justify-center gap-1.5 text-xs text-red-400 hover:text-red-300 py-1.5 rounded border border-red-500/20 hover:bg-red-500/10 transition-colors">
              <X size={11} />Limpar Filtros
            </button>
          )}
        </div>

        {/* Stats footer */}
        <div className="px-4 py-4 border-t border-white/10">
          <div className="grid grid-cols-2 gap-2">
            <div className="text-center">
              <div className="text-amber-400 font-bold font-display text-lg">{stats.tier1}</div>
              <div className="text-white/30 text-xs">TIER 1</div>
            </div>
            <div className="text-center">
              <div className="text-blue-400 font-bold font-display text-lg">{stats.tier2}</div>
              <div className="text-white/30 text-xs">TIER 2</div>
            </div>
            <div className="text-center">
              <div className="text-emerald-400 font-bold font-display text-lg">{stats.activeAds}</div>
              <div className="text-white/30 text-xs">Ads Ativos</div>
            </div>
            <div className="text-center">
              <div className="text-white/60 font-bold font-display text-lg">{stats.total}</div>
              <div className="text-white/30 text-xs">Total</div>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div>
            <h1 className="font-display font-bold text-slate-900 text-xl">
              {view === "table" ? "Empresas Pesquisadas" : "Análise & Tendências"}
            </h1>
            <p className="text-slate-400 text-sm mt-0.5">
              {filtered.length} de {companies.length} empresas · Interior de São Paulo · Mar 2026
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Buscar empresa, cidade, CNPJ..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9 w-64 text-sm h-9"
              />
            </div>
          </div>
        </header>

        {/* KPI Row */}
        <div className="px-6 py-4 grid grid-cols-4 gap-4 flex-shrink-0">
          <KPICard label="TIER 1 — Active" value={stats.tier1} sub="Anúncios confirmados" color="#F59E0B" icon={TrendingUp} />
          <KPICard label="TIER 2 — Potential" value={stats.tier2} sub="Sinais de crescimento" color="#3B82F6" icon={Activity} />
          <KPICard label="Anúncios Ativos" value={stats.activeAds} sub="Meta ou LinkedIn" color="#10B981" icon={Megaphone} />
          <KPICard label="Interior SP" value={stats.spInterior} sub="Macrorregiões confirmadas" color="#6366F1" icon={MapPin} />
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto px-6 pb-6">
          {view === "table" ? (
            <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide w-8">#</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide">Empresa</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide">CNPJ</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide">Cidade</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide">Setor</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide">Equipe Mkt</th>
                    <th className="text-center px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide">Ads</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide">Sinal B2B</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide">Tier</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide">Contato Mkt</th>
                    <th className="px-4 py-3 w-8"></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((c) => (
                    <tr
                      key={c.id}
                      className={`border-b border-slate-50 table-row-hover ${c.tier === "TIER 1 - ACTIVE" ? "tier-1" : ""} cursor-pointer`}
                      onClick={() => setSelectedCompany(c)}
                    >
                      <td className="px-4 py-3 text-xs text-slate-300 font-mono">{c.id}</td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-800">{c.brand_name}</div>
                        <div className="text-xs text-slate-400 truncate max-w-[160px]">{c.razao_social}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-mono text-xs text-slate-500">{c.cnpj}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <MapPin size={11} className="text-slate-300 flex-shrink-0" />
                          <span className="text-slate-600 text-xs">{c.city}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{
                          background: `${SECTOR_COLORS[c.sector_group] || "#94A3B8"}18`,
                          color: SECTOR_COLORS[c.sector_group] || "#64748B"
                        }}>
                          {c.sector_group}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <MaturityBar score={c.marketing_score} />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <ActiveDot active={c.active_ads === "Y"} />
                      </td>
                      <td className="px-4 py-3 max-w-[180px]">
                        <div className="text-xs text-slate-500 truncate">{c.top_b2b_signal}</div>
                      </td>
                      <td className="px-4 py-3">
                        <TierBadge tier={c.tier} />
                      </td>
                      <td className="px-4 py-3">
                        {c.highest_mkt_contact !== "N/A" ? (
                          <a
                            href={c.highest_mkt_contact}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={e => e.stopPropagation()}
                          >
                            <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-blue-500 hover:text-blue-700">
                              <Linkedin size={13} />
                            </Button>
                          </a>
                        ) : (
                          <span className="text-slate-200 text-xs">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <ChevronRight size={14} className="text-slate-300" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && (
                <div className="py-16 text-center text-slate-400">
                  <Filter size={32} className="mx-auto mb-3 opacity-30" />
                  <div className="font-medium">Nenhuma empresa encontrada</div>
                  <div className="text-sm mt-1">Tente ajustar os filtros ou a busca</div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <TierDistributionChart />
                <AdsActivityChart filtered={filtered} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <SectorChart filtered={filtered} />
                <MacroregionChart filtered={filtered} />
              </div>

              {/* Top TIER 1 Companies */}
              <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
                <h3 className="font-display font-semibold text-slate-800 mb-4 text-sm flex items-center gap-2">
                  <Star size={14} className="text-amber-500" />
                  TIER 1 — Empresas com Maior Maturidade de Marketing
                </h3>
                <div className="space-y-3">
                  {companies
                    .filter(c => c.tier === "TIER 1 - ACTIVE")
                    .sort((a, b) => b.marketing_score - a.marketing_score)
                    .map(c => (
                      <div key={c.id} className="flex items-center gap-4 p-3 rounded-lg bg-amber-50/50 border border-amber-100 hover:bg-amber-50 transition-colors cursor-pointer" onClick={() => setSelectedCompany(c)}>
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-slate-800 text-sm">{c.brand_name}</div>
                          <div className="text-xs text-slate-400">{c.city} · {c.sector_group}</div>
                        </div>
                        <div className="flex items-center gap-3">
                          <ActiveDot active={c.active_ads === "Y"} />
                          {c.gptw && <Badge variant="outline" className="text-xs border-amber-300 text-amber-600 bg-amber-50"><Award size={10} className="mr-1" />GPTW</Badge>}
                          <div className="text-right">
                            <MaturityBar score={c.marketing_score} />
                          </div>
                        </div>
                        <ChevronRight size={14} className="text-slate-300 flex-shrink-0" />
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Company Detail Modal */}
      {selectedCompany && (
        <CompanyModal company={selectedCompany} onClose={() => setSelectedCompany(null)} />
      )}
    </div>
  );
}
