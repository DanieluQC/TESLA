import type { DeviceTelemetry, StationAnalytics, DailyUsage } from '../types';
import { format, eachDayOfInterval, startOfYear, isSameDay } from 'date-fns';

const US_BOUNDS = {
    minLat: 30.0, // Cut off some of the north/south to keep it central
    maxLat: 45.0,
    minLng: -120.0,
    maxLng: -75.0,
};

function random(min: number, max: number) {
    return Math.random() * (max - min) + min;
}

function randomStatus(): DeviceTelemetry['status'] {
    const r = Math.random();
    if (r < 0.6) return 'available';
    if (r < 0.85) return 'occupied';
    if (r < 0.95) return 'fault';
    return 'offline';
}

export function generateStations(count: number = 50): DeviceTelemetry[] {
    return Array.from({ length: count }).map((_, i) => {
        const status = randomStatus();
        const isOccupied = status === 'occupied';

        return {
            station_id: `ST-${1000 + i}`,
            connector_id: `CN-${1000 + i}-A`,
            timestamp_utc: new Date().toISOString(),
            status,
            power_kw: isOccupied ? Math.floor(random(20, 150)) : 0,
            session_id: isOccupied ? `SES-${Math.random().toString(36).substr(2, 9)}` : null,
            energy_kwh_session: isOccupied ? Math.floor(random(5, 80)) : null,
            lat: random(US_BOUNDS.minLat, US_BOUNDS.maxLat),
            lng: random(US_BOUNDS.minLng, US_BOUNDS.maxLng),
        };
    });
}

export const INITIAL_DATA = generateStations(50);

// Historical Data Generation
export function generateStationAnalytics(stations: DeviceTelemetry[]): StationAnalytics[] {
    const today = new Date();
    const start = startOfYear(new Date(2025, 0, 1));
    const days = eachDayOfInterval({ start, end: today });

    return stations.map(station => {
        // Assign a random profile
        const profileRoll = Math.random();
        const profile: StationAnalytics['usage_profile'] =
            profileRoll > 0.7 ? 'HIGH_TRAFFIC' :
                profileRoll > 0.3 ? 'STANDARD' : 'LOW_TRAFFIC';

        const history: DailyUsage[] = days.map(day => {
            let baseHours = 0;
            let variance = 0;

            switch (profile) {
                case 'HIGH_TRAFFIC':
                    baseHours = 14;
                    variance = 6;
                    break;
                case 'STANDARD':
                    baseHours = 8;
                    variance = 4;
                    break;
                case 'LOW_TRAFFIC':
                    baseHours = 3;
                    variance = 3;
                    break;
            }

            // Add some seasonality or randomness
            const randomHours = Math.min(24, Math.max(0, baseHours + (Math.random() * variance * 2 - variance)));

            // If it's today, we start with a partial value (mocking that the day isn't over)
            // But for the sake of the "live update" requirement, we'll start it at a base value 
            // and let the client increment it.
            const isToday = isSameDay(day, today);
            const hours = isToday ? Math.max(0, randomHours * (new Date().getHours() / 24)) : randomHours;

            return {
                date: format(day, 'yyyy-MM-dd'),
                hours_operational: Number(hours.toFixed(1)),
                efficiency_score: Math.floor(Math.random() * 20 + 80), // 80-100 score
            };
        });

        return {
            station_id: station.station_id,
            history,
            usage_profile: profile
        };
    });
}

export const INITIAL_ANALYTICS = generateStationAnalytics(INITIAL_DATA);
