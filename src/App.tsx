import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Beaker, 
  Settings, 
  Info, 
  ChevronRight, 
  Thermometer, 
  Droplets, 
  Layers, 
  Zap,
  Plus,
  Trash2,
  AlertCircle,
  ArrowRight
} from 'lucide-react';
import { 
  DIOLS, 
  predictTmMixed, 
  PredictionResult, 
  cn 
} from './lib/calculator';
import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell
} from 'recharts';

export default function App() {
  const [composition, setComposition] = useState<Record<string, number>>({
    DEG: 1.0
  });
  const [targetMn, setTargetMn] = useState(1500);
  const [activeTab, setActiveTab] = useState<'designer' | 'database' | 'theory'>('designer');

  const result: PredictionResult = useMemo(() => predictTmMixed(composition, targetMn), [composition, targetMn]);

  const handleAddDiol = (id: string) => {
    if (composition[id] !== undefined) return;
    setComposition(prev => ({ ...prev, [id]: 0 }));
  };

  const handleRemoveDiol = (id: string) => {
    const newComp = { ...composition };
    delete newComp[id];
    // Normalize if empty
    if (Object.keys(newComp).length === 0) {
      newComp['DEG'] = 1.0;
    }
    setComposition(newComp);
  };

  const handleUpdateFrac = (id: string, val: number) => {
    setComposition(prev => ({ ...prev, [id]: val }));
  };

  const radarData = [
    { subject: 'Tm (°C)', value: Math.max(0, (result.tmPred as number) / 200 * 100), full: 100 },
    { subject: 'CED (J/cm³)', value: Math.max(0, (result.cedAvg as number) / 600 * 100), full: 100 },
    { subject: 'δ (J/cm³)½', value: Math.max(0, (result.deltaAvg as number) / 30 * 100), full: 100 },
    { subject: 'Cryst.', value: (result.crystAvg as number) * 100, full: 100 },
    { subject: 'n Repeat', value: Math.min(100, (result.nRepeat as number) * 5), full: 100 },
  ];

  const barData = Object.entries(result.composition).map(([key, val]) => ({
    name: key,
    value: (val as number) * 100
  }));

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
              <Beaker size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">rPET Designer</h1>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Polyol Composition Lab</p>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
            {(['designer', 'database', 'theory'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "px-4 py-1.5 rounded-md text-sm font-medium transition-all",
                  activeTab === tab 
                    ? "bg-white text-blue-600 shadow-sm" 
                    : "text-slate-600 hover:text-slate-900"
                )}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          {activeTab === 'designer' && (
            <motion.div 
              key="designer"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8"
            >
              {/* Controls Column */}
              <div className="lg:col-span-4 space-y-6">
                <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-2 mb-6">
                    <Settings className="text-blue-600" size={20} />
                    <h2 className="font-bold text-slate-800">Parameters</h2>
                  </div>
                  
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        Target Mn (g/mol)
                      </label>
                      <input 
                        type="range" 
                        min="500" 
                        max="3000" 
                        step="100"
                        value={targetMn}
                        onChange={(e) => setTargetMn(Number(e.target.value))}
                        className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                      />
                      <div className="flex justify-between mt-2 text-xs font-mono text-slate-500">
                        <span>500</span>
                        <span className="text-blue-600 font-bold text-sm">{targetMn}</span>
                        <span>3000</span>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100">
                      <div className="flex items-center justify-between mb-4">
                        <label className="text-sm font-semibold text-slate-700">Diol Composition</label>
                        <div className="relative group">
                          <button className="p-1.5 bg-slate-100 hover:bg-blue-100 text-slate-600 hover:text-blue-600 rounded-lg transition-colors">
                            <Plus size={18} />
                          </button>
                          <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10 p-2">
                            {Object.values(DIOLS).map(diol => (
                              <button
                                key={diol.id}
                                onClick={() => handleAddDiol(diol.id)}
                                disabled={composition[diol.id] !== undefined}
                                className="w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-between"
                              >
                                <span>{diol.id}</span>
                                <span className="text-[10px] text-slate-400">{diol.name}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        {Object.entries(composition).map(([id, val]) => (
                          <div key={id} className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm font-bold text-slate-700">{id}</span>
                              <button 
                                onClick={() => handleRemoveDiol(id)}
                                className="text-slate-400 hover:text-red-500 transition-colors"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                            <input 
                              type="range" 
                              min="0" 
                              max="1" 
                              step="0.01"
                              value={val}
                              onChange={(e) => handleUpdateFrac(id, Number(e.target.value))}
                              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                            />
                            <div className="flex justify-between mt-1 text-[10px] font-mono text-slate-400">
                              <span>0%</span>
                              <span className="text-blue-600 font-bold">{((val as number) * 100).toFixed(0)}%</span>
                              <span>100%</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>

                <section className="bg-blue-600 p-6 rounded-2xl text-white shadow-xl shadow-blue-200">
                  <div className="flex items-center gap-2 mb-4">
                    <Info size={20} />
                    <h3 className="font-bold">Design Tip</h3>
                  </div>
                  <p className="text-sm text-blue-50/90 leading-relaxed">
                    To achieve a Tm between 40-60°C, try mixing a high-crystallinity diol like <b>BDO</b> (30-40%) with a disrupting diol like <b>MPO</b> or <b>DEG</b>.
                  </p>
                </section>
              </div>

              {/* Results Column */}
              <div className="lg:col-span-8 space-y-8">
                {/* Main Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2 bg-orange-100 text-orange-600 rounded-lg">
                        <Thermometer size={20} />
                      </div>
                      <span className="text-sm font-medium text-slate-500">Predicted Tm</span>
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-bold text-slate-900">{result.tmPred.toFixed(1)}</span>
                      <span className="text-lg font-medium text-slate-400">°C</span>
                    </div>
                    <div className={cn(
                      "mt-3 text-xs font-bold px-2 py-1 rounded-full inline-block",
                      result.tmPred >= 40 && result.tmPred <= 60 
                        ? "bg-emerald-100 text-emerald-700" 
                        : "bg-slate-100 text-slate-500"
                    )}>
                      {result.tmPred >= 40 && result.tmPred <= 60 ? "✓ Target Range" : "Outside Target"}
                    </div>
                  </div>

                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                        <Droplets size={20} />
                      </div>
                      <span className="text-sm font-medium text-slate-500">Avg. CED</span>
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-bold text-slate-900">{result.cedAvg.toFixed(0)}</span>
                      <span className="text-sm font-medium text-slate-400">J/cm³</span>
                    </div>
                    <p className="mt-3 text-[10px] text-slate-400 uppercase tracking-wider font-bold">Cohesive Energy Density</p>
                  </div>

                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg">
                        <Layers size={20} />
                      </div>
                      <span className="text-sm font-medium text-slate-500">Solubility δ</span>
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-bold text-slate-900">{result.deltaAvg.toFixed(1)}</span>
                      <span className="text-sm font-medium text-slate-400">(J/cm³)½</span>
                    </div>
                    <p className="mt-3 text-[10px] text-slate-400 uppercase tracking-wider font-bold">Hansen Parameter</p>
                  </div>

                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2 bg-purple-100 text-purple-600 rounded-lg">
                        <Zap size={20} />
                      </div>
                      <span className="text-sm font-medium text-slate-500">OH Value</span>
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-bold text-slate-900">{result.ohv.toFixed(1)}</span>
                      <span className="text-sm font-medium text-slate-400">mgKOH/g</span>
                    </div>
                    <p className="mt-3 text-[10px] text-slate-400 uppercase tracking-wider font-bold">Hydroxyl Value</p>
                  </div>
                </div>

                {/* Charts Area */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                      <ChevronRight className="text-blue-600" size={18} />
                      Property Profile
                    </h3>
                    <div className="h-[300px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                          <PolarGrid stroke="#e2e8f0" />
                          <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12, fontWeight: 500 }} />
                          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                          <Radar
                            name="Polyol"
                            dataKey="value"
                            stroke="#3b82f6"
                            fill="#3b82f6"
                            fillOpacity={0.5}
                          />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                      <ChevronRight className="text-blue-600" size={18} />
                      Composition Mix
                    </h3>
                    <div className="h-[300px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={barData} layout="vertical" margin={{ left: 20, right: 30 }}>
                          <XAxis type="number" hide />
                          <YAxis 
                            dataKey="name" 
                            type="category" 
                            tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <Tooltip 
                            cursor={{ fill: 'transparent' }}
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                          />
                          <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20}>
                            {barData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                {/* Detailed Analysis */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="font-bold text-slate-800">Thermodynamic Analysis</h3>
                    <span className="text-xs font-mono text-slate-400">Mn = {targetMn} g/mol</span>
                  </div>
                  <div className="p-6">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                      <div className="space-y-1">
                        <span className="text-xs font-bold text-slate-400 uppercase">Mixing Entropy</span>
                        <p className="text-lg font-mono text-slate-700">{result.sMix.toFixed(3)}</p>
                        <p className="text-[10px] text-slate-400">Shannon entropy index</p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-xs font-bold text-slate-400 uppercase">Crystallinity Factor</span>
                        <p className="text-lg font-mono text-slate-700">{result.crystAvg.toFixed(3)}</p>
                        <p className="text-[10px] text-slate-400">Weighted symmetry factor</p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-xs font-bold text-slate-400 uppercase">Repeat Units (n)</span>
                        <p className="text-lg font-mono text-slate-700">{result.nRepeat.toFixed(1)}</p>
                        <p className="text-[10px] text-slate-400">Avg. chain length</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'database' && (
            <motion.div 
              key="database"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Object.values(DIOLS).map(diol => (
                  <div key={diol.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-bold text-lg text-slate-800">{diol.id}</h3>
                      <span className="text-xs font-mono bg-slate-100 px-2 py-1 rounded text-slate-500">{diol.mw} g/mol</span>
                    </div>
                    <p className="text-sm text-slate-600 mb-4 font-medium">{diol.name}</p>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400">Reference Tm</span>
                        <span className="font-bold text-slate-700">{diol.tmRef}°C</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400">Cryst. Factor</span>
                        <span className="font-bold text-slate-700">{diol.crystFactor}</span>
                      </div>
                      <div className="pt-3 border-t border-slate-50 text-[11px] text-slate-500 italic leading-relaxed">
                        {diol.note}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'theory' && (
            <motion.div 
              key="theory"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-3xl mx-auto space-y-8"
            >
              <section className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                <h2 className="text-2xl font-bold text-slate-900 mb-6">Methodology</h2>
                <div className="prose prose-slate max-w-none">
                  <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 mb-8">
                    <h3 className="text-lg font-bold text-blue-600 mb-4">1. Cohesive Energy Density (CED)</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Calculated using the <b>Van Krevelen Group Contribution Method</b>. Each [Diol-TPA] repeat unit is decomposed into functional groups.
                    </p>
                    <div className="mt-4 font-mono text-xs p-4 bg-slate-900 text-blue-300 rounded-xl">
                      δ = ΣF_d / ΣV <br/>
                      CED = ΣE_coh / ΣV
                    </div>
                  </div>

                  <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 mb-8">
                    <h3 className="text-lg font-bold text-emerald-600 mb-4">2. Tm Prediction Model</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      A semi-empirical model based on reference oligomers (Mn≈1500) with corrections for:
                    </p>
                    <ul className="mt-4 space-y-2 text-sm text-slate-600">
                      <li className="flex items-start gap-2">
                        <ArrowRight size={14} className="mt-1 text-emerald-500 shrink-0" />
                        <span><b>Crystallinity Factor:</b> Weighted symmetry of the chain segments.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <ArrowRight size={14} className="mt-1 text-emerald-500 shrink-0" />
                        <span><b>Copolymer Inhibition:</b> δ differences disrupt lattice regularity.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <ArrowRight size={14} className="mt-1 text-emerald-500 shrink-0" />
                        <span><b>Mixing Entropy:</b> Shannon entropy reduces thermodynamic stability.</span>
                      </li>
                    </ul>
                  </div>

                  <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100">
                    <div className="flex items-center gap-2 text-amber-700 mb-2">
                      <AlertCircle size={18} />
                      <h4 className="font-bold">Important Note</h4>
                    </div>
                    <p className="text-xs text-amber-800 leading-relaxed">
                      These calculations are theoretical design starting points. Actual melting points (Tm) must be verified via Differential Scanning Calorimetry (DSC). Residual EG from rPET glycolysis will also affect the final composition.
                    </p>
                  </div>
                </div>
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-slate-200 py-8 bg-white">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
            Developed for Chemical Engineering & Polymer Science
          </p>
        </div>
      </footer>
    </div>
  );
}
