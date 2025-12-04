import { useMemo } from 'react';
import { INITIAL_ANALYTICS } from '../lib/mockData';
import { generateRecommendations } from '../lib/planningUtils';
import { AlertTriangle, TrendingUp, MapPin, Zap, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function Planning() {
    const { t, language } = useTheme();
    const recommendations = useMemo(() => generateRecommendations(INITIAL_ANALYTICS, language), [language]);

    const stats = {
        criticalSites: recommendations.filter(r => r.priority === 'CRITICAL').length,
        totalRecommendations: recommendations.length,
        projectedRoi: '240%'
    };

    return (
        <div className="p-6 h-[calc(100vh-4rem)] flex flex-col gap-6 overflow-y-auto">
            <div className="flex flex-col gap-2">
                <h1 className="text-2xl font-bold text-slate-100 dark:text-slate-100 text-slate-900">{t.planning.title}</h1>
                <p className="text-slate-400 dark:text-slate-400 text-slate-600">{t.planning.subtitle}</p>
            </div>

            {/* Executive Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl relative overflow-hidden shadow-sm dark:shadow-none">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <AlertTriangle className="w-24 h-24 text-rose-500" />
                    </div>
                    <div className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-2">{t.planning.criticalBottlenecks}</div>
                    <div className="text-4xl font-bold text-slate-900 dark:text-slate-100">{stats.criticalSites}</div>
                    <div className="text-rose-500 text-sm mt-2 font-medium">{t.planning.immediateAction}</div>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl relative overflow-hidden shadow-sm dark:shadow-none">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <MapPin className="w-24 h-24 text-blue-500" />
                    </div>
                    <div className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-2">{t.planning.expansionOpportunities}</div>
                    <div className="text-4xl font-bold text-slate-900 dark:text-slate-100">{stats.totalRecommendations}</div>
                    <div className="text-blue-500 text-sm mt-2 font-medium">{t.planning.highUtilization}</div>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-xl relative overflow-hidden shadow-sm dark:shadow-none">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <TrendingUp className="w-24 h-24 text-emerald-500" />
                    </div>
                    <div className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-2">{t.planning.projectedRoi}</div>
                    <div className="text-4xl font-bold text-slate-900 dark:text-slate-100">{stats.projectedRoi}</div>
                    <div className="text-emerald-500 text-sm mt-2 font-medium">{t.planning.demandCapture}</div>
                </div>
            </div>

            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-4">{t.planning.strategicRecommendations}</h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {recommendations.map((rec) => (
                    <div
                        key={rec.station_id}
                        className={`bg-white dark:bg-slate-900 border rounded-xl p-6 flex flex-col gap-4 transition-all hover:shadow-lg ${rec.priority === 'CRITICAL'
                                ? 'border-rose-500/30 shadow-rose-500/5'
                                : 'border-slate-200 dark:border-slate-800'
                            }`}
                    >
                        <div className="flex justify-between items-start">
                            <div>
                                <div className="flex items-center gap-3 mb-1">
                                    <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">{rec.station_id}</h3>
                                    {rec.priority === 'CRITICAL' && (
                                        <span className="bg-rose-500/20 text-rose-600 dark:text-rose-400 text-xs px-2 py-0.5 rounded font-bold uppercase tracking-wide">
                                            Critical
                                        </span>
                                    )}
                                </div>
                                <div className="text-slate-500 dark:text-slate-400 text-sm">
                                    {t.planning.avgUtilization}: <span className="text-slate-700 dark:text-slate-200 font-medium">{rec.utilization_rate.toFixed(1)}%</span>
                                </div>
                            </div>
                            <div className={`p-3 rounded-lg ${rec.type === 'EXPAND_CAPACITY' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-blue-500/10 text-blue-500'
                                }`}>
                                {rec.type === 'EXPAND_CAPACITY' ? <Zap className="w-6 h-6" /> : <MapPin className="w-6 h-6" />}
                            </div>
                        </div>

                        <div className="bg-slate-50 dark:bg-slate-950/50 rounded-lg p-4 border border-slate-200 dark:border-slate-800/50">
                            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{t.planning.recommendation}</div>
                            <div className={`text-lg font-bold mb-1 ${rec.type === 'EXPAND_CAPACITY' ? 'text-emerald-600 dark:text-emerald-400' : 'text-blue-600 dark:text-blue-400'
                                }`}>
                                {rec.type === 'EXPAND_CAPACITY' ? t.planning.expandCapacity : t.planning.newSite}
                            </div>
                            <p className="text-slate-600 dark:text-slate-400 text-sm italic border-l-2 border-slate-300 dark:border-slate-700 pl-3 py-1 my-3">
                                "{rec.justification}"
                            </p>
                        </div>

                        <div className="flex-1">
                            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">{t.planning.actionPlan}</div>
                            <ul className="space-y-2">
                                {rec.action_items.map((item, idx) => (
                                    <li key={idx} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
                                        <CheckCircle2 className="w-4 h-4 text-slate-400 dark:text-slate-500 mt-0.5 shrink-0" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <button className="mt-2 w-full py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-200 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 group">
                            {t.planning.generatePdf}
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
