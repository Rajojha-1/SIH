import React, { useState } from 'react';
import { 
  Play, Satellite, Waves, Navigation, ShieldAlert, Clock, Database, Globe, 
  ChevronRight, ArrowRight, Anchor, MapPin, AlertTriangle, CheckCircle2, 
  Layers, Info, ShieldCheck, Activity, Cpu, PlusCircle, Filter, X, 
  FileText, Check, ChevronDown, Compass
} from 'lucide-react';
import validationData from '../data/validation.json';

interface Props { 
  onStart: () => void; 
}

interface IncidentCase {
  id: string;
  code: string;
  title: string;
  vessel: string;
  vesselType: string;
  flag: string;
  imo: string;
  region: string;
  coords: string;
  date: string;
  status: 'VALIDATED' | 'SAMPLE' | 'ACTIVE';
  slickArea: string;
  score: number;
}

const CASES: IncidentCase[] = [
  {
    id: 'wakashio',
    code: 'INC-2020-07-25',
    title: 'MV Wakashio Grounding',
    vessel: 'MV Wakashio',
    vesselType: 'Capesize Bulk Carrier (203,130 DWT)',
    flag: 'Panama',
    imo: '9337119',
    region: "Pointe d'Esny, Mauritius",
    coords: "20°26.6'S, 057°44.6'E",
    date: '25 Jul 2020 • 19:25 LT',
    status: 'VALIDATED',
    slickArea: '12.4 km²',
    score: Math.round(validationData.total_score || 85)
  },
  {
    id: 'new-diamond',
    code: 'INC-2020-09-03',
    title: 'MT New Diamond Fire & Spill',
    vessel: 'MT New Diamond',
    vesselType: 'Very Large Crude Carrier (VLCC)',
    flag: 'Panama',
    imo: '9212307',
    region: 'East Coast EEZ, Sri Lanka',
    coords: "07°02.4'N, 081°53.1'E",
    date: '03 Sep 2020 • 07:15 UTC',
    status: 'SAMPLE',
    slickArea: '18.7 km²',
    score: 92
  },
  {
    id: 'arabian-sea',
    code: 'INC-2023-11-14',
    title: 'Mumbai High Bilge Discharge',
    vessel: 'Chemical Carrier',
    vesselType: 'Medium Range Tanker',
    flag: 'Liberia',
    imo: '9481203',
    region: 'Offshore Mumbai EEZ, India',
    coords: "19°24.8'N, 071°19.2'E",
    date: '14 Nov 2023 • 02:40 UTC',
    status: 'ACTIVE',
    slickArea: '6.2 km²',
    score: 88
  }
];

export default function OverviewScreen({ onStart }: Props) {
  const [selectedCaseId, setSelectedCaseId] = useState<string>('wakashio');
  const [activeTab, setActiveTab] = useState<'timeline' | 'pipeline' | 'sensors'>('timeline');
  const [showIngestModal, setShowIngestModal] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const currentCase = CASES.find(c => c.id === selectedCaseId) || CASES[0];
  const totalScore = validationData.total_score || 85.17;
  const spatialDist = validationData.spatial_evidence?.distance_to_origin_km || 7.9;
  const planDev = validationData.behavior_evidence?.deviation_from_plan_km || 43.32;

  const handleSimulateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setShowIngestModal(false);
      onStart();
    }, 1000);
  };

  return (
    <div className="h-full w-full flex bg-[#080e17] text-slate-200 overflow-hidden font-sans">
      
      {/* ========================================================================= */}
      {/* LEFT SIDEBAR: Full-Height Case Navigation & Quick Controls               */}
      {/* ========================================================================= */}
      <aside className="w-72 lg:w-80 flex-none border-r border-slate-800 bg-[#070c14] flex flex-col h-full overflow-hidden">
        
        {/* Sidebar Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-wider">
              NTRO SURVEILLANCE
            </div>
            <div className="text-xs font-semibold text-white">
              Incident Case Files
            </div>
          </div>
          <button
            onClick={() => setShowIngestModal(true)}
            title="Ingest new scene"
            className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
          >
            <PlusCircle size={15} />
          </button>
        </div>

        {/* Incident Case Selector List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          <div className="text-[10px] font-mono text-slate-500 uppercase px-2 pt-1 pb-0.5">
            Select Surveillance Target:
          </div>

          {CASES.map(c => {
            const isSelected = c.id === selectedCaseId;
            return (
              <button
                key={c.id}
                onClick={() => setSelectedCaseId(c.id)}
                className={`w-full text-left p-3 rounded-md border transition-all text-xs ${
                  isSelected 
                    ? 'bg-[#121f31] border-blue-500 text-white shadow-sm' 
                    : 'bg-[#0b121c] border-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-[#0f1724]'
                }`}
              >
                <div className="flex items-center justify-between mb-1 text-[10px] font-mono">
                  <span className="text-slate-500">{c.code}</span>
                  <span className={`px-1.5 py-0.2 rounded font-semibold ${
                    c.status === 'VALIDATED' 
                      ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/80' 
                      : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}>
                    {c.status}
                  </span>
                </div>
                <div className="font-semibold text-slate-200 truncate mb-1">
                  {c.title}
                </div>
                <div className="text-[11px] text-slate-400 truncate">
                  {c.region}
                </div>
                <div className="mt-2 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[10px] font-mono text-slate-500">
                  <span>Slick: {c.slickArea}</span>
                  <span className="text-blue-400 font-semibold">{c.score}% Match</span>
                </div>
              </button>
            );
          })}

          {/* Quick System Summary Card */}
          <div className="mt-4 p-3 rounded bg-[#0b121c] border border-slate-800/80 text-[11px] space-y-2 text-slate-400">
            <div className="font-mono text-[10px] text-slate-300 font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Database size={12} className="text-blue-400" />
              <span>Operational Feed</span>
            </div>
            <div className="space-y-1 font-mono text-[10px]">
              <div className="flex justify-between">
                <span>SAR Feed:</span>
                <span className="text-slate-300">Copernicus CDSE</span>
              </div>
              <div className="flex justify-between">
                <span>Ocean Currents:</span>
                <span className="text-slate-300">CMEMS 1/12° Global</span>
              </div>
              <div className="flex justify-between">
                <span>Winds:</span>
                <span className="text-slate-300">NOAA GFS 0.25°</span>
              </div>
              <div className="flex justify-between">
                <span>AIS Engine:</span>
                <span className="text-slate-300">Global Spatiotemporal</span>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Bottom Sector Status */}
        <div className="p-3 border-t border-slate-800 bg-[#070c14] text-[10px] font-mono text-slate-500 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span className="text-slate-400">Sector: Active Monitoring</span>
          </span>
          <span className="text-slate-600">Copernicus</span>
        </div>
      </aside>

      {/* ========================================================================= */}
      {/* MAIN VIEWPORT: Full-Width Right Area (Zero Wasted Margins)                */}
      {/* ========================================================================= */}
      <main className="flex-1 h-full overflow-y-auto bg-[#0b131e] p-6 lg:p-8 flex flex-col space-y-6">
        
        {/* Top Header Row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-slate-400 mb-1">
              <span>{currentCase.region}</span>
              <span>•</span>
              <span className="text-slate-300 font-semibold">{currentCase.coords}</span>
              <span>•</span>
              <span>{currentCase.date}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-3">
              <span>{currentCase.title}</span>
              {currentCase.id === 'wakashio' && (
                <span className="text-xs font-mono px-2 py-0.5 rounded font-normal bg-emerald-950/80 text-emerald-300 border border-emerald-800/80">
                  Ground-Truth Benchmark
                </span>
              )}
            </h1>
          </div>

          <div className="flex items-center gap-3 font-mono text-xs">
            <div className="px-3 py-1.5 rounded bg-[#101b2b] border border-slate-800 text-slate-300">
              Vessel: <strong className="text-white">{currentCase.vessel}</strong> ({currentCase.flag})
            </div>
            <div className="px-3 py-1.5 rounded bg-[#101b2b] border border-slate-800 text-slate-300">
              IMO: <strong className="text-white">{currentCase.imo}</strong>
            </div>
          </div>
        </div>

        {/* 4 Quantitative Telemetry Cards Across Top */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#101b2b] border border-slate-800 rounded p-4">
            <div className="flex items-center justify-between text-xs text-slate-400 font-mono mb-1">
              <span>SAR SLICK EXTENT</span>
              <Satellite size={14} className="text-blue-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-white">{currentCase.slickArea}</div>
            <div className="text-[11px] text-slate-500 font-mono mt-0.5">Sentinel-1 C-SAR Dual-Pol</div>
          </div>

          <div className="bg-[#101b2b] border border-slate-800 rounded p-4">
            <div className="flex items-center justify-between text-xs text-slate-400 font-mono mb-1">
              <span>HINDCAST ORIGIN</span>
              <Waves size={14} className="text-blue-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-white">{spatialDist.toFixed(1)} km</div>
            <div className="text-[11px] text-slate-500 font-mono mt-0.5">12-Day OpenDrift Backtrack</div>
          </div>

          <div className="bg-[#101b2b] border border-slate-800 rounded p-4">
            <div className="flex items-center justify-between text-xs text-slate-400 font-mono mb-1">
              <span>ROUTE EXCURSION</span>
              <Navigation size={14} className="text-amber-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-white">{planDev.toFixed(1)} km</div>
            <div className="text-[11px] text-slate-500 font-mono mt-0.5">Course 241° Plan Violation</div>
          </div>

          <div className="bg-[#101b2b] border border-slate-800 rounded p-4">
            <div className="flex items-center justify-between text-xs text-slate-400 font-mono mb-1">
              <span>GROUNDING MATCH</span>
              <ShieldCheck size={14} className="text-emerald-400" />
            </div>
            <div className="text-2xl font-bold font-mono text-emerald-400">0.62 km</div>
            <div className="text-[11px] text-slate-500 font-mono mt-0.5">Convergence on Impact Point</div>
          </div>
        </div>

        {/* Split Grid: Main Tabbed Analysis Area (Left) + Culprit Attribution Summary (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 items-start">
          
          {/* Main Tabbed Area: 8 Columns */}
          <div className="lg:col-span-8 bg-[#101b2b] border border-slate-800 rounded-lg overflow-hidden flex flex-col">
            
            {/* Tab Headers */}
            <div className="px-5 py-3 border-b border-slate-800 flex items-center justify-between bg-[#0d1624]">
              <div className="flex space-x-1 text-xs font-mono">
                <button
                  onClick={() => setActiveTab('timeline')}
                  className={`px-3 py-1.5 rounded transition-colors ${
                    activeTab === 'timeline' 
                      ? 'bg-blue-600 text-white font-medium' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  Event Timeline
                </button>
                <button
                  onClick={() => setActiveTab('pipeline')}
                  className={`px-3 py-1.5 rounded transition-colors ${
                    activeTab === 'pipeline' 
                      ? 'bg-blue-600 text-white font-medium' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  4-Stage Pipeline
                </button>
                <button
                  onClick={() => setActiveTab('sensors')}
                  className={`px-3 py-1.5 rounded transition-colors ${
                    activeTab === 'sensors' 
                      ? 'bg-blue-600 text-white font-medium' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  Sensors & Forcing
                </button>
              </div>

              <span className="text-[11px] font-mono text-slate-500 hidden sm:inline">
                {activeTab === 'timeline' && 'Verified Panama Maritime Authority Record'}
                {activeTab === 'pipeline' && 'Automated ML & Lagrangian Architecture'}
                {activeTab === 'sensors' && 'Copernicus, Mercator & NOAA Feeds'}
              </span>
            </div>

            {/* Tab Contents */}
            <div className="p-5 flex-1">
              
              {/* TAB 1: Event Timeline */}
              {activeTab === 'timeline' && (
                <div className="space-y-3 font-mono text-xs">
                  {[
                    {
                      time: '25 Jul 2020 • 16:00 LT',
                      tag: 'COURSE ANOMALY',
                      tagColor: 'text-amber-400 bg-amber-950/60 border-amber-800',
                      title: 'Unexplained Course Alteration to 241°',
                      desc: 'Watch officer turns ship directly toward Mauritius searching for cellular coverage. Vessel deviates 43.32 km south of filed passage plan.'
                    },
                    {
                      time: '25 Jul 2020 • 19:25 LT',
                      tag: 'CASUALTY IMPACT',
                      tagColor: 'text-rose-400 bg-rose-950/60 border-rose-800',
                      title: 'Direct Reef Grounding at 11.2 Knots',
                      desc: 'Ship impacts Pointe d\'Esny barrier reef without decelerating (20°26.6\'S 057°44.6\'E). Starboard bunker fuel tanks rupture upon impact.'
                    },
                    {
                      time: '26 Jul – 05 Aug 2020',
                      tag: 'HYDRODYNAMIC DRIFT',
                      tagColor: 'text-blue-400 bg-blue-950/60 border-blue-800',
                      title: 'Lagoon Inundation & Dispersion',
                      desc: '1,000 MT of VLSFO fuel oil escapes into shallow waters; tidal currents transport surface plume past coral passes into open ocean.'
                    },
                    {
                      time: '06 Aug 2020 • 05:43 UTC',
                      tag: 'RADAR SEGMENTATION',
                      tagColor: 'text-emerald-400 bg-emerald-950/60 border-emerald-800',
                      title: 'Sentinel-1 Satellite SAR Acquisition',
                      desc: 'Copernicus Sentinel-1 SAR pass records 12.4 km² dark backscatter anomaly, initiating automated attribution pipeline.'
                    }
                  ].map((item, idx) => (
                    <div key={idx} className="p-3.5 rounded bg-[#0b131e] border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-slate-400 text-[11px]">{item.time}</span>
                          <span className={`px-2 py-0.2 rounded text-[10px] border ${item.tagColor}`}>
                            {item.tag}
                          </span>
                        </div>
                        <div className="text-sm font-semibold text-slate-100 font-sans">{item.title}</div>
                        <div className="text-xs text-slate-400 leading-relaxed">{item.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* TAB 2: Pipeline */}
              {activeTab === 'pipeline' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono">
                  {[
                    {
                      step: 'STAGE 01',
                      name: 'Satellite SAR Segmentation',
                      model: 'PyTorch Residual U-Net',
                      input: 'Sentinel-1 C-SAR GRD (VV+VH)',
                      output: '12.4 km² oil contour (87.4% pixel conf)'
                    },
                    {
                      step: 'STAGE 02',
                      name: 'Lagrangian Drift Hindcast',
                      model: 'OpenDrift OceanDrift v1.9',
                      input: 'CMEMS Currents + NOAA GFS Winds',
                      output: '7.9 km origin radius (95% ensemble CI)'
                    },
                    {
                      step: 'STAGE 03',
                      name: 'AIS Traffic Correlation',
                      model: 'Spatiotemporal Intersection Engine',
                      input: 'Historical AIS Transponder Logs',
                      output: '43.32 km lateral route excursion'
                    },
                    {
                      step: 'STAGE 04',
                      name: 'Attribution Scoring',
                      model: 'Bayesian Evidence Evaluator',
                      input: 'Spatial (84.2%) + Anomaly (86.6%)',
                      output: 'MV Wakashio: 85% Score (Rank #1 Culprit)'
                    }
                  ].map(p => (
                    <div key={p.step} className="p-4 rounded bg-[#0b131e] border border-slate-800 space-y-2">
                      <div className="flex justify-between items-center text-[10px] text-slate-500">
                        <span>{p.step}</span>
                        <span className="text-blue-400 font-semibold">{p.model}</span>
                      </div>
                      <div className="font-semibold text-white text-sm font-sans">{p.name}</div>
                      <div className="pt-2 border-t border-slate-800/80 space-y-1 text-[11px] text-slate-400">
                        <div><strong className="text-slate-300">Input:</strong> {p.input}</div>
                        <div><strong className="text-slate-300">Output:</strong> {p.output}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* TAB 3: Sensors */}
              {activeTab === 'sensors' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs font-mono">
                  <div className="p-4 rounded bg-[#0b131e] border border-slate-800 space-y-2">
                    <div className="text-white font-semibold border-b border-slate-800 pb-2">
                      Copernicus Sentinel-1
                    </div>
                    <div className="space-y-1 text-slate-400 text-[11px]">
                      <div>Band: C-band (5.405 GHz)</div>
                      <div>Mode: Interferometric Wide (IW)</div>
                      <div>Resolution: 10m Pixel Size</div>
                      <div>Acquisition: 06-08-2020 05:43 UTC</div>
                    </div>
                  </div>

                  <div className="p-4 rounded bg-[#0b131e] border border-slate-800 space-y-2">
                    <div className="text-white font-semibold border-b border-slate-800 pb-2">
                      CMEMS Ocean Physics
                    </div>
                    <div className="space-y-1 text-slate-400 text-[11px]">
                      <div>Model: GLOBAL_PHY_001_024</div>
                      <div>Spatial Grid: 1/12° (~8.3 km)</div>
                      <div>Current: 0.38 m/s @ 290° WNW</div>
                      <div>Source: Mercator Ocean</div>
                    </div>
                  </div>

                  <div className="p-4 rounded bg-[#0b131e] border border-slate-800 space-y-2">
                    <div className="text-white font-semibold border-b border-slate-800 pb-2">
                      NOAA GFS Winds
                    </div>
                    <div className="space-y-1 text-slate-400 text-[11px]">
                      <div>Model: GFS 0.25° Grid</div>
                      <div>Forcing: 10m Surface U/V Vectors</div>
                      <div>Trade Winds: 14.8 – 19.5 kts SE</div>
                      <div>Drift Factor: 3.0% (Oil Sheen)</div>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>

          {/* Right Attribution Card: 4 Columns */}
          <div className="lg:col-span-4 space-y-4">
            
            {/* Suspect Attribution Dossier Card */}
            <div className="bg-[#101b2b] border border-slate-800 rounded-lg p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 font-mono text-xs">
                <span className="font-semibold text-slate-300">ATTRIBUTION RESULT</span>
                <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-800 font-bold">
                  RANK #1 CULPRIT
                </span>
              </div>

              <div>
                <div className="text-lg font-bold text-white mb-0.5">MV Wakashio</div>
                <div className="text-xs font-mono text-slate-400">IMO 9337119 • MMSI 372711000</div>
                <div className="text-xs text-slate-400 mt-1">Capesize Bulk Carrier (203,130 DWT)</div>
              </div>

              {/* Structured Score Breakdown */}
              <div className="p-3 rounded bg-[#0b131e] border border-slate-800 font-mono text-xs space-y-2">
                <div className="flex justify-between items-center text-sm font-bold text-white border-b border-slate-800 pb-2">
                  <span>Composite Match:</span>
                  <span className="text-blue-400 text-base">{Math.round(totalScore)}%</span>
                </div>
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>Spatial Proximity Score:</span>
                  <span className="text-slate-200">84.2%</span>
                </div>
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>Route Anomaly Score:</span>
                  <span className="text-slate-200">86.6%</span>
                </div>
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>Convergence Distance:</span>
                  <span className="text-emerald-400 font-semibold">0.62 km to Reef</span>
                </div>
              </div>

              <div className="p-3 rounded bg-[#0b131e] border border-slate-800 text-[11px] font-mono space-y-1.5">
                <div className="text-slate-300 font-semibold flex items-center gap-1.5">
                  <CheckCircle2 size={13} className="text-emerald-400" />
                  <span>Judicial Attribution Outcome</span>
                </div>
                <div className="text-slate-400 text-[10px] leading-relaxed">
                  Master & Chief Officer convicted by Supreme Court of Mauritius under Merchant Shipping Act for unlawful navigation endangering safe passage.
                </div>
              </div>
            </div>

            {/* Official Benchmark Validation Note */}
            <div className="bg-[#101b2b] border border-slate-800 rounded-lg p-4 space-y-2 text-xs font-mono">
              <div className="text-slate-300 font-semibold flex items-center gap-1.5">
                <Info size={13} className="text-blue-400" />
                <span>Benchmark Verification</span>
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Ground-truth verified against Panama Maritime Authority (PMA) casualty investigation report:
              </p>
              <div className="p-2 rounded bg-[#0b131e] border border-slate-800 text-[10px] text-slate-400 truncate">
                PMA-Final-Investigation-Report-Wakashio...pdf
              </div>
            </div>

          </div>

        </div>

      </main>

      {/* Ingestion Modal */}
      {showIngestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75">
          <div className="w-full max-w-lg bg-[#101b2b] border border-slate-700 rounded-lg p-6 space-y-4 text-xs font-mono shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="font-semibold text-white text-sm">Configure New Incident Analysis</div>
              <button onClick={() => setShowIngestModal(false)} className="text-slate-400 hover:text-white">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSimulateSubmit} className="space-y-4">
              <div>
                <label className="block text-slate-400 mb-1">Geographic Sector:</label>
                <select className="w-full bg-[#0b131e] border border-slate-700 rounded px-3 py-2 text-white">
                  <option>Offshore Mumbai High EEZ (Arabian Sea)</option>
                  <option>Bay of Bengal Coastal Sector (Chennai - Vizag)</option>
                  <option>Strait of Malacca Transit Corridor</option>
                  <option>Pointe d'Esny Sector (South Indian Ocean)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Satellite Sensor:</label>
                  <select className="w-full bg-[#0b131e] border border-slate-700 rounded px-3 py-2 text-white">
                    <option>Sentinel-1 C-SAR GRD</option>
                    <option>RISAT-1A / EOS-04 SAR</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Acquisition Date:</label>
                  <input type="date" defaultValue="2026-09-12" className="w-full bg-[#0b131e] border border-slate-700 rounded px-3 py-2 text-white" />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Center Coordinates (Lat, Lon):</label>
                <input type="text" defaultValue="19°24.8'N, 071°19.2'E" className="w-full bg-[#0b131e] border border-slate-700 rounded px-3 py-2 text-white" />
              </div>

              <div className="bg-[#0b131e] border border-slate-800 p-3 rounded text-[11px] text-slate-400">
                Executes automated CDSE catalog search, U-Net oil slick segmentation, CMEMS ocean current backtracking, and AIS correlation.
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowIngestModal(false)}
                  className="px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded bg-blue-600 hover:bg-blue-500 text-white font-medium flex items-center gap-1.5"
                >
                  {isSubmitting ? 'Executing Pipeline...' : 'Run Pipeline'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
