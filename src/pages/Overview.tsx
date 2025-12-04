import { useMemo } from 'react';
import { useTelemetryData } from '../context/TelemetryContext';
import { Zap, Activity, Clock, AlertTriangle } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { MapContainer, TileLayer, CircleMarker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useTheme } from '../context/ThemeContext';

// Mock historical data for the chart
const generateHistory = () => {
    const data = [];
    const now = new Date();
    for (let i = 24; i >= 0; i--) {
        data.push({
            time: new Date(now.getTime() - i * 3600 * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            load: Math.floor(Math.random() * 2000) + 1000,
        });
    }
    return data;
};

const historyData = generateHistory();

export default function Overview() {
    const { data } = useTelemetryData();
    const { t } = useTheme();

    const stats = useMemo(() => {
        const activeSessions = data.filter(d => d.status === 'occupied').length;
        const totalPower = data.reduce((acc, curr) => acc + curr.power_kw, 0);
        const faults = data.filter(d => d.status === 'fault').length;
        const faultRate = ((faults / data.length) * 100).toFixed(1);

        return {
            activeSessions,
            totalPower,
            faults,
            faultRate
        };
    }, [data]);

    return (
        <div className="p-6 space-y-6">
            <h1 className="text-2xl font-bold text-slate-100">{t.overview.title}</h1>

            {/* KPI Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <KpiCard
                    title={t.overview.activeSessions}
                    value={stats.activeSessions.toString()}
                    icon={Zap}
                    trend="+12%"
                    trendUp={true}
                    color="text-emerald-500"
                    vsText={t.overview.vsLast24h}
                />
                <KpiCard
                    title={t.overview.networkLoad}
                    value={`${stats.totalPower.toLocaleString()} kW`}
                    icon={Activity}
                    trend="+5%"
                    trendUp={true}
                    color="text-blue-500"
                    vsText={t.overview.vsLast24h}
                />
                <KpiCard
                    title={t.overview.avgSessionTime}
                    value="42m"
                    icon={Clock}
                    trend="-2m"
                    trendUp={false}
                    color="text-amber-500"
                    vsText={t.overview.vsLast24h}
                />
                <KpiCard
                    title={t.overview.systemHealth}
                    value={`${(100 - Number(stats.faultRate)).toFixed(1)}%`}
                    subValue={`${stats.faults} ${t.overview.activeFaults}`}
                    icon={AlertTriangle}
                    trend={`${stats.faultRate}% ${t.overview.faultRate}`}
                    trendUp={Number(stats.faultRate) > 5}
                    inverseTrend
                    color="text-rose-500"
                    vsText={t.overview.vsLast24h}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Chart */}
                <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6">
                    <h2 className="text-lg font-semibold text-slate-100 mb-4">{t.overview.networkLoad} (24h)</h2>
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={historyData}>
                                <defs>
                                    <linearGradient id="colorLoad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                                <XAxis dataKey="time" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}kW`} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }}
                                    itemStyle={{ color: '#10b981' }}
                                />
                                <Area type="monotone" dataKey="load" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorLoad)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Mini Map */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col">
                    <h2 className="text-lg font-semibold text-slate-100 mb-4">{t.overview.liveCoverage}</h2>
                    <div className="flex-1 min-h-[250px] rounded-lg overflow-hidden relative z-0 isolate">
                        <MapContainer
                            center={[39.8283, -98.5795]}
                            zoom={3}
                            style={{ height: '100%', width: '100%' }}
                            zoomControl={false}
                            attributionControl={false}
                        >
                            <TileLayer
                                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                            />
                            {data.map(station => (
                                <CircleMarker
                                    key={station.station_id}
                                    center={[station.lat, station.lng]}
                                    radius={3}
                                    pathOptions={{
                                        color: station.status === 'available' ? '#10b981' :
                                            station.status === 'occupied' ? '#f59e0b' :
                                                station.status === 'fault' ? '#f43f5e' : '#64748b',
                                        fillOpacity: 0.8,
                                        stroke: false
                                    }}
                                />
                            ))}
                        </MapContainer>
                    </div>
                </div>
            </div>
        </div>
    );
}

function KpiCard({ title, value, subValue, icon: Icon, trend, trendUp, inverseTrend, color, vsText }: any) {
    const isPositive = inverseTrend ? !trendUp : trendUp;

    return (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <p className="text-sm font-medium text-slate-400">{title}</p>
                    <h3 className="text-2xl font-bold text-slate-100 mt-1">{value}</h3>
                    {subValue && <p className="text-xs text-slate-500 mt-1">{subValue}</p>}
                </div>
                <div className={`p-2 rounded-lg bg-slate-800 ${color}`}>
                    <Icon className="w-5 h-5" />
                </div>
            </div>
            <div className="flex items-center gap-2 text-sm">
                <span className={isPositive ? "text-emerald-500" : "text-rose-500"}>
                    {trend}
                </span>
                <span className="text-slate-500">{vsText}</span>
            </div>
        </div>
    );
}
