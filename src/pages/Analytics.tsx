import { useState, useEffect, useMemo } from 'react';
import { useTelemetryData } from '../context/TelemetryContext';
import { INITIAL_ANALYTICS } from '../lib/mockData';
import type { StationAnalytics } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Search, TrendingUp, Calendar, Zap } from 'lucide-react';
import { format } from 'date-fns';
import { useTheme } from '../context/ThemeContext';

export default function Analytics() {
    const { data: liveData } = useTelemetryData();
    const { t } = useTheme();
    const [analyticsData, setAnalyticsData] = useState<StationAnalytics[]>(INITIAL_ANALYTICS);
    const [selectedStationId, setSelectedStationId] = useState<string | null>(INITIAL_ANALYTICS[0]?.station_id || null);
    const [searchTerm, setSearchTerm] = useState('');

    // Simulate live updates to "Today's" usage
    useEffect(() => {
        const interval = setInterval(() => {
            setAnalyticsData(currentAnalytics => {
                return currentAnalytics.map(stationAnalytics => {
                    const liveStation = liveData.find(s => s.station_id === stationAnalytics.station_id);

                    // If station is currently occupied, increment today's usage
                    if (liveStation && liveStation.status === 'occupied') {
                        const newHistory = [...stationAnalytics.history];
                        const todayIndex = newHistory.length - 1;
                        const todayEntry = newHistory[todayIndex];

                        // Increment by a small amount (simulating 5 seconds of usage)
                        // 5 seconds = 5/3600 hours ~= 0.0014 hours
                        const newHours = Math.min(24, todayEntry.hours_operational + (5 / 3600));

                        newHistory[todayIndex] = {
                            ...todayEntry,
                            hours_operational: Number(newHours.toFixed(4))
                        };

                        return {
                            ...stationAnalytics,
                            history: newHistory
                        };
                    }
                    return stationAnalytics;
                });
            });
        }, 5000);

        return () => clearInterval(interval);
    }, [liveData]);

    const selectedStation = useMemo(() =>
        analyticsData.find(s => s.station_id === selectedStationId),
        [analyticsData, selectedStationId]);

    const filteredStations = useMemo(() =>
        analyticsData.filter(s => s.station_id.toLowerCase().includes(searchTerm.toLowerCase())),
        [analyticsData, searchTerm]);

    const averageUptime = useMemo(() => {
        if (!selectedStation) return 0;
        const total = selectedStation.history.reduce((acc, curr) => acc + curr.hours_operational, 0);
        return (total / selectedStation.history.length).toFixed(1);
    }, [selectedStation]);

    return (
        <div className="p-6 h-[calc(100vh-4rem)] flex flex-col gap-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-100">{t.analytics.title}</h1>
                    <p className="text-slate-400">{t.analytics.subtitle}</p>
                </div>

                <div className="flex items-center gap-3 bg-slate-900 p-1 rounded-lg border border-slate-800">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <input
                            type="text"
                            placeholder={t.header.searchPlaceholder}
                            className="bg-transparent border-none focus:ring-0 text-sm text-slate-100 pl-9 w-48"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 flex-1 min-h-0">
                {/* Station List */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl flex flex-col overflow-hidden">
                    <div className="p-4 border-b border-slate-800 font-semibold text-slate-100 flex justify-between items-center">
                        <span>{t.analytics.stations}</span>
                        <span className="text-xs bg-slate-800 text-slate-400 px-2 py-1 rounded-full">{filteredStations.length}</span>
                    </div>
                    <div className="flex-1 overflow-y-auto p-2 space-y-1">
                        {filteredStations.map(station => (
                            <button
                                key={station.station_id}
                                onClick={() => setSelectedStationId(station.station_id)}
                                className={`w-full text-left p-3 rounded-lg text-sm transition-colors flex items-center justify-between group ${selectedStationId === station.station_id
                                    ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                                    }`}
                            >
                                <span className="font-medium">{station.station_id}</span>
                                <span className={`text-xs px-2 py-0.5 rounded ${station.usage_profile === 'HIGH_TRAFFIC' ? 'bg-blue-500/20 text-blue-400' :
                                    station.usage_profile === 'LOW_TRAFFIC' ? 'bg-slate-700 text-slate-400' :
                                        'bg-slate-700 text-slate-300'
                                    }`}>
                                    {station.usage_profile === 'HIGH_TRAFFIC' ? t.analytics.high : station.usage_profile === 'LOW_TRAFFIC' ? t.analytics.low : t.analytics.std}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Main Chart Area */}
                <div className="lg:col-span-3 flex flex-col gap-6">
                    {selectedStation ? (
                        <>
                            {/* Stats Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
                                    <div className="text-slate-400 text-sm mb-1 flex items-center gap-2">
                                        <Calendar className="w-4 h-4" /> {t.analytics.daysTracked}
                                    </div>
                                    <div className="text-2xl font-bold text-slate-100">{selectedStation.history.length}</div>
                                </div>
                                <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
                                    <div className="text-slate-400 text-sm mb-1 flex items-center gap-2">
                                        <TrendingUp className="w-4 h-4" /> {t.analytics.avgDailyUptime}
                                    </div>
                                    <div className="text-2xl font-bold text-slate-100">{averageUptime}h <span className="text-sm font-normal text-slate-500">/ 24h</span></div>
                                </div>
                                <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
                                    <div className="text-slate-400 text-sm mb-1 flex items-center gap-2">
                                        <Zap className="w-4 h-4" /> {t.analytics.usageProfile}
                                    </div>
                                    <div className="text-2xl font-bold text-slate-100 capitalize">{selectedStation.usage_profile.replace('_', ' ').toLowerCase()}</div>
                                </div>
                            </div>

                            {/* Chart */}
                            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex-1 min-h-[400px] flex flex-col">
                                <div className="flex justify-between items-center mb-6">
                                    <h2 className="text-lg font-bold text-slate-100">{t.analytics.dailyHours}</h2>
                                    <div className="flex items-center gap-2 text-sm">
                                        <div className="w-3 h-3 bg-emerald-500 rounded-sm"></div>
                                        <span className="text-slate-400">{t.analytics.operationalHours}</span>
                                    </div>
                                </div>

                                <div className="flex-1">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={selectedStation.history} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                                            <XAxis
                                                dataKey="date"
                                                stroke="#64748b"
                                                fontSize={12}
                                                tickLine={false}
                                                axisLine={false}
                                                tickFormatter={(value) => format(new Date(value), 'MMM d')}
                                                minTickGap={30}
                                            />
                                            <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} domain={[0, 24]} />
                                            <Tooltip
                                                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }}
                                                cursor={{ fill: '#1e293b', opacity: 0.4 }}
                                                formatter={(value: number) => [`${value.toFixed(1)} hours`, t.analytics.operationalHours]}
                                                labelFormatter={(label) => format(new Date(label), 'MMMM d, yyyy')}
                                            />
                                            <Bar dataKey="hours_operational" fill="#10b981" radius={[2, 2, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex items-center justify-center text-slate-500">
                            {t.analytics.selectStation}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
