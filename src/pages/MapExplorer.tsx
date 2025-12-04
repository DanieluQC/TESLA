import { useState } from 'react';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import { useTelemetryData } from '../context/TelemetryContext';
import type { DeviceTelemetry } from '../types';
import L from 'leaflet';
import { X, Battery, Zap, AlertTriangle, Navigation } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

// Fix for default marker icons
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

const statusColors = {
    available: 'bg-emerald-500',
    occupied: 'bg-amber-500',
    fault: 'bg-rose-500',
    offline: 'bg-slate-500',
};

const createCustomIcon = (status: DeviceTelemetry['status']) => {
    return L.divIcon({
        className: 'custom-marker',
        html: `<div class="w-4 h-4 rounded-full border-2 border-white ${statusColors[status]} shadow-lg"></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
    });
};

export default function MapExplorer() {
    const { data } = useTelemetryData();
    const { t } = useTheme();
    const [selectedStation, setSelectedStation] = useState<DeviceTelemetry | null>(null);

    return (
        <div className="relative h-[calc(100vh-4rem)] w-full">
            <MapContainer
                center={[39.8283, -98.5795]}
                zoom={4}
                style={{ height: '100%', width: '100%' }}
                zoomControl={false}
            >
                <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                />
                {data.map(station => (
                    <Marker
                        key={station.station_id}
                        position={[station.lat, station.lng]}
                        icon={createCustomIcon(station.status)}
                        eventHandlers={{
                            click: () => setSelectedStation(station),
                        }}
                    />
                ))}
            </MapContainer>

            {/* Station Drawer */}
            {selectedStation && (
                <div className="absolute top-4 right-4 w-80 bg-slate-900/95 backdrop-blur border border-slate-800 rounded-xl shadow-2xl p-6 z-[1000] animate-in slide-in-from-right-10 fade-in duration-200">
                    <button
                        onClick={() => setSelectedStation(null)}
                        className="absolute top-4 right-4 text-slate-400 hover:text-slate-100"
                    >
                        <X className="w-5 h-5" />
                    </button>

                    <div className="flex items-center gap-3 mb-6">
                        <div className={`w-3 h-3 rounded-full ${statusColors[selectedStation.status]}`}></div>
                        <div>
                            <h2 className="text-lg font-bold text-slate-100">{selectedStation.station_id}</h2>
                            <p className="text-xs text-slate-400 uppercase tracking-wider font-medium">{selectedStation.status}</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="bg-slate-950/50 rounded-lg p-4 border border-slate-800">
                            <div className="flex items-center gap-3 mb-2">
                                <Zap className="w-4 h-4 text-emerald-500" />
                                <span className="text-sm text-slate-400">{t.common.currentPower}</span>
                            </div>
                            <div className="text-2xl font-bold text-slate-100">{selectedStation.power_kw} kW</div>
                        </div>

                        <div className="bg-slate-950/50 rounded-lg p-4 border border-slate-800">
                            <div className="flex items-center gap-3 mb-2">
                                <Battery className="w-4 h-4 text-blue-500" />
                                <span className="text-sm text-slate-400">{t.common.sessionEnergy}</span>
                            </div>
                            <div className="text-2xl font-bold text-slate-100">
                                {selectedStation.energy_kwh_session ? `${selectedStation.energy_kwh_session} kWh` : '--'}
                            </div>
                        </div>

                        {selectedStation.status === 'fault' && (
                            <div className="bg-rose-500/10 rounded-lg p-4 border border-rose-500/20">
                                <div className="flex items-center gap-3 mb-2">
                                    <AlertTriangle className="w-4 h-4 text-rose-500" />
                                    <span className="text-sm text-rose-500 font-medium">{t.common.criticalFault}</span>
                                </div>
                                <p className="text-xs text-rose-200">{t.map.connectorOffline}</p>
                            </div>
                        )}

                        <Link
                            to={`/stations/${selectedStation.station_id}`}
                            className="block w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold py-3 rounded-lg text-center transition-colors flex items-center justify-center gap-2"
                        >
                            <Navigation className="w-4 h-4" />
                            {t.common.viewDetails}
                        </Link>
                    </div>
                </div>
            )}
        </div>
    );
}
