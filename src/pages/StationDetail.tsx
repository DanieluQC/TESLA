import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTelemetryData } from '../context/TelemetryContext';
import { ArrowLeft, Zap, Battery } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { format, subMinutes } from 'date-fns';
import { useTheme } from '../context/ThemeContext';

const TESLA_MODELS = ['Tesla Model 3', 'Tesla Model Y', 'Tesla Model S', 'Tesla Model X', 'Tesla Cybertruck'];
const OTHER_MODELS = ['Ford Mustang Mach-E', 'Rivian R1T', 'Hyundai Ioniq 5', 'Porsche Taycan', 'Chevrolet Bolt', 'Volkswagen ID.4'];

const getRandomVehicle = () => {
    const isTesla = Math.random() < 0.65;
    const list = isTesla ? TESLA_MODELS : OTHER_MODELS;
    return list[Math.floor(Math.random() * list.length)];
};

const generateSessionData = (baseId: number, date: Date) => {
    const durationMins = Math.floor(Math.random() * 45) + 15; // 15-60 mins
    // Avg power between 50kW and 120kW
    const avgPower = Math.floor(Math.random() * 70) + 50;
    const energy = (durationMins / 60) * avgPower;

    return {
        id: `SES-${baseId}`,
        vehicle: getRandomVehicle(),
        duration: `${durationMins}m`,
        energy: `${energy.toFixed(1)} kWh`,
        date: format(date, 'MMM dd, HH:mm'),
        timestamp: date, // Keep for sorting if needed, though we generate in order
    };
};

export default function StationDetail() {
    const { id } = useParams();
    const { data } = useTelemetryData();
    const { t } = useTheme();
    const station = data.find(s => s.station_id === id);

    const [powerHistory, setPowerHistory] = useState<{ time: string, power: number }[]>([]);

    // Initialize sessions with strict requirements
    const [sessions, setSessions] = useState(() => {
        const initialSessions = [];
        let currentId = 2000; // Starting ID
        let currentTime = new Date();

        // Generate 10 sessions going back in time
        for (let i = 0; i < 10; i++) {
            // Gap between 14 and 35 minutes
            const gap = Math.floor(Math.random() * 22) + 14;
            currentTime = subMinutes(currentTime, gap);

            initialSessions.push(generateSessionData(currentId - i, currentTime));
        }
        // Sort by ID descending (Newest first) - although our loop pushed newest first effectively if we consider ID
        // Actually, we generated SES-2000, SES-1999... so SES-2000 is the "newest" ID but "oldest" time?
        // Wait, "ID mas reciente" usually means higher number.
        // Let's fix the generation order.
        // We want the LIST to be: [SES-2009, SES-2008, ... SES-2000]
        // SES-2009 is the MOST RECENT (closest to now).

        const sortedSessions = [];
        let timeCursor = new Date();
        let idCursor = 2050; // Start high

        for (let i = 0; i < 10; i++) {
            // Gap between 14 and 35 minutes
            const gap = Math.floor(Math.random() * 22) + 14;
            timeCursor = subMinutes(timeCursor, gap);

            sortedSessions.push(generateSessionData(idCursor - i, timeCursor));
        }

        return sortedSessions; // Already in descending order of ID and Time (roughly)
    });

    const lastIdRef = useRef(2050);

    // Live Power Chart Logic (Keep existing)
    useEffect(() => {
        if (station) {
            setPowerHistory(prev => {
                const newPoint = {
                    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
                    power: station.power_kw
                };
                const newHistory = [...prev, newPoint];
                if (newHistory.length > 20) newHistory.shift();
                return newHistory;
            });
        }
    }, [station, station?.power_kw]);

    // New Session Simulation Logic (14-35 min intervals)
    useEffect(() => {
        let timeoutId: ReturnType<typeof setTimeout>;

        const scheduleNextSession = () => {
            // Random delay between 14 and 35 minutes
            // Converted to ms: (14 to 35) * 60 * 1000
            // For DEMO purposes, we might want this faster, but user asked for 14-35 mins.
            // I will stick to the requirement.
            const delayMinutes = Math.floor(Math.random() * 22) + 14;
            const delayMs = delayMinutes * 60 * 1000;

            timeoutId = setTimeout(() => {
                const newId = lastIdRef.current + 1;
                lastIdRef.current = newId;
                const newSession = generateSessionData(newId, new Date());

                setSessions(prev => [newSession, ...prev].slice(0, 50));
                scheduleNextSession();
            }, delayMs);
        };

        scheduleNextSession();

        return () => clearTimeout(timeoutId);
    }, []);

    if (!station) return <div className="p-6 text-slate-400">{t.stationDetail.stationNotFound}</div>;

    const statusColors = {
        available: 'bg-emerald-500 text-emerald-950',
        occupied: 'bg-amber-500 text-amber-950',
        fault: 'bg-rose-500 text-rose-950',
        offline: 'bg-slate-500 text-slate-950',
    };

    // Mock predictive data
    const predictiveData = Array.from({ length: 12 }).map((_, i) => ({
        hour: `${i + 8}:00`,
        occupancy: Math.floor(Math.random() * 100),
    }));

    return (
        <div className="p-6 space-y-6 max-w-7xl mx-auto">
            <Link to="/map" className="inline-flex items-center text-slate-400 hover:text-slate-100 transition-colors">
                <ArrowLeft className="w-4 h-4 mr-2" />
                {t.common.backToMap}
            </Link>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-100 flex items-center gap-3">
                        {station.station_id}
                        <span className={`px-3 py-1 rounded-full text-sm font-bold uppercase tracking-wider flex items-center gap-2 ${statusColors[station.status]}`}>
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-current"></span>
                            </span>
                            {station.status}
                        </span>
                    </h1>
                    <p className="text-slate-400 mt-1">{t.common.connector} {station.connector_id} • {station.lat.toFixed(4)}, {station.lng.toFixed(4)}</p>
                </div>

                <div className="flex gap-4">
                    <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl min-w-[150px]">
                        <div className="text-sm text-slate-400 mb-1">{t.common.currentPower}</div>
                        <div className="text-2xl font-bold text-slate-100 flex items-center gap-2">
                            <Zap className="w-5 h-5 text-emerald-500" />
                            {station.power_kw} kW
                        </div>
                    </div>
                    <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl min-w-[150px]">
                        <div className="text-sm text-slate-400 mb-1">{t.common.sessionEnergy}</div>
                        <div className="text-2xl font-bold text-slate-100 flex items-center gap-2">
                            <Battery className="w-5 h-5 text-blue-500" />
                            {station.energy_kwh_session || 0} kWh
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Live Power Chart */}
                <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6">
                    <h2 className="text-lg font-semibold text-slate-100 mb-4">{t.stationDetail.realTimePower}</h2>
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={powerHistory}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                                <XAxis dataKey="time" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} domain={[0, 200]} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }}
                                />
                                <Line type="monotone" dataKey="power" stroke="#10b981" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Predictive Panel */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                    <h2 className="text-lg font-semibold text-slate-100 mb-4">{t.stationDetail.predictedOccupancy}</h2>
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={predictiveData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                                <XAxis dataKey="hour" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                                <Tooltip
                                    cursor={{ fill: '#1e293b', opacity: 0.4 }}
                                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }}
                                />
                                <Bar dataKey="occupancy" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* History Table */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                <div className="p-6 border-b border-slate-800">
                    <h2 className="text-lg font-semibold text-slate-100">{t.stationDetail.recentSessions}</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-950 text-slate-400">
                            <tr>
                                <th className="px-6 py-3 font-medium">{t.stationDetail.sessionId}</th>
                                <th className="px-6 py-3 font-medium">{t.stationDetail.date}</th>
                                <th className="px-6 py-3 font-medium">{t.stationDetail.vehicle}</th>
                                <th className="px-6 py-3 font-medium">{t.stationDetail.duration}</th>
                                <th className="px-6 py-3 font-medium">{t.stationDetail.energyDelivered}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                            {sessions.map((session) => (
                                <tr key={session.id} className="hover:bg-slate-800/50 transition-colors">
                                    <td className="px-6 py-4 font-mono text-slate-300">{session.id}</td>
                                    <td className="px-6 py-4 text-slate-300">{session.date}</td>
                                    <td className="px-6 py-4 text-slate-300">{session.vehicle}</td>
                                    <td className="px-6 py-4 text-slate-300">{session.duration}</td>
                                    <td className="px-6 py-4 text-emerald-500 font-medium">{session.energy}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
