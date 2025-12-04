import { useState, useEffect, useRef } from 'react';
import { useTelemetryData } from '../context/TelemetryContext';
import type { DeviceTelemetry } from '../types';
import { AlertTriangle, CheckCircle, Terminal } from 'lucide-react';
import { format } from 'date-fns';
import { useTheme } from '../context/ThemeContext';

interface LogEvent {
    id: string;
    timestamp: string;
    stationId: string;
    type: 'INFO' | 'WARNING' | 'ERROR' | 'SUCCESS';
    message: string;
    raw?: string;
}

export default function LiveOps() {
    const { data } = useTelemetryData();
    const { t } = useTheme();
    const [logs, setLogs] = useState<LogEvent[]>([]);
    const prevDataRef = useRef<DeviceTelemetry[]>(data);

    useEffect(() => {
        const newLogs: LogEvent[] = [];
        const now = new Date();
        const timeStr = format(now, 'HH:mm:ss.SSS');

        data.forEach((station) => {
            const prevStation = prevDataRef.current.find(s => s.station_id === station.station_id);
            if (!prevStation) return;

            if (station.status !== prevStation.status) {
                let type: LogEvent['type'] = 'INFO';
                if (station.status === 'fault') type = 'ERROR';
                if (station.status === 'available' && prevStation.status === 'fault') type = 'SUCCESS';

                newLogs.push({
                    id: Math.random().toString(36).substr(2, 9),
                    timestamp: timeStr,
                    stationId: station.station_id,
                    type,
                    message: t.liveOps.statusChanged.replace('{prev}', prevStation.status).replace('{curr}', station.status),
                    raw: JSON.stringify({ station_id: station.station_id, status: station.status, power: station.power_kw })
                });
            }
        });

        if (newLogs.length > 0) {
            setLogs(prev => [...newLogs, ...prev].slice(0, 50));
        }

        prevDataRef.current = data;
    }, [data, t]);

    const activeFaults = data.filter(s => s.status === 'fault');

    return (
        <div className="p-6 h-[calc(100vh-4rem)] flex flex-col gap-6">
            <h1 className="text-2xl font-bold text-slate-100">{t.liveOps.title}</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
                {/* Live Feed */}
                <div className="lg:col-span-2 bg-slate-950 border border-slate-800 rounded-xl flex flex-col overflow-hidden">
                    <div className="p-4 border-b border-slate-800 bg-slate-900 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Terminal className="w-5 h-5 text-slate-400" />
                            <h2 className="font-mono text-sm font-bold text-slate-100">{t.liveOps.telemetryStream}</h2>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-emerald-500">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                            </span>
                            {t.liveOps.live}
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-2 font-mono text-xs">
                        {logs.length === 0 && (
                            <div className="text-slate-500 text-center py-10">{t.liveOps.waitingForTelemetry}</div>
                        )}
                        {logs.map((log) => (
                            <div key={log.id} className="flex gap-4 p-2 hover:bg-slate-900 rounded transition-colors border-l-2 border-transparent hover:border-slate-700">
                                <span className="text-slate-500 shrink-0">{log.timestamp}</span>
                                <span className={`font-bold shrink-0 w-20 ${log.type === 'ERROR' ? 'text-rose-500' :
                                    log.type === 'WARNING' ? 'text-amber-500' :
                                        log.type === 'SUCCESS' ? 'text-emerald-500' : 'text-blue-500'
                                    }`}>
                                    [{log.type}]
                                </span>
                                <span className="text-slate-300 shrink-0 w-24">{log.stationId}</span>
                                <div className="flex-1">
                                    <span className="text-slate-300">{log.message}</span>
                                    {log.raw && (
                                        <div className="mt-1 text-slate-600 truncate">{log.raw}</div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Alerts Panel */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl flex flex-col overflow-hidden">
                    <div className="p-4 border-b border-slate-800 flex items-center justify-between">
                        <h2 className="font-bold text-slate-100 flex items-center gap-2">
                            <AlertTriangle className="w-5 h-5 text-rose-500" />
                            {t.liveOps.activeAlerts}
                            <span className="bg-rose-500/20 text-rose-500 text-xs px-2 py-0.5 rounded-full">{activeFaults.length}</span>
                        </h2>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                        {activeFaults.length === 0 && (
                            <div className="text-slate-500 text-center py-10 flex flex-col items-center gap-2">
                                <CheckCircle className="w-8 h-8 text-emerald-500/50" />
                                <p>{t.liveOps.noActiveFaults}</p>
                            </div>
                        )}
                        {activeFaults.map((station) => (
                            <div key={station.station_id} className="bg-rose-500/5 border border-rose-500/20 p-4 rounded-lg">
                                <div className="flex justify-between items-start mb-2">
                                    <span className="font-bold text-rose-200">{station.station_id}</span>
                                    <span className="text-xs text-rose-400">{format(new Date(station.timestamp_utc), 'HH:mm:ss')}</span>
                                </div>
                                <p className="text-sm text-rose-300 mb-3">{t.liveOps.connectorOffline}</p>
                                <button className="w-full py-2 bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold rounded transition-colors">
                                    {t.common.acknowledge}
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
