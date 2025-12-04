import { useState, useEffect } from 'react';
import type { DeviceTelemetry } from '../types';

// Global counter for sequential session IDs
let globalSessionCounter = 2000;

export function useTelemetry(initialData: DeviceTelemetry[]) {
    const [data, setData] = useState<DeviceTelemetry[]>(initialData);

    useEffect(() => {
        const interval = setInterval(() => {
            setData(currentData => {
                return currentData.map(station => {
                    // 10% chance to change state or update values
                    if (Math.random() > 0.3) return station;

                    const r = Math.random();
                    let newStatus = station.status;
                    let newPower = station.power_kw;
                    let newSessionId = station.session_id;
                    let newEnergy = station.energy_kwh_session;

                    // Simple state machine simulation
                    if (station.status === 'available' && r < 0.3) {
                        newStatus = 'occupied';
                        newPower = Math.floor(Math.random() * 100) + 20;
                        newSessionId = `SES-${globalSessionCounter++}`;
                        newEnergy = 0;
                    } else if (station.status === 'occupied') {
                        if (r < 0.1) {
                            newStatus = 'available';
                            newPower = 0;
                            newSessionId = null;
                            newEnergy = null;
                        } else {
                            // Update charging stats
                            newPower = Math.max(0, newPower + (Math.random() * 20 - 10));
                            newEnergy = (newEnergy || 0) + (newPower / 3600) * 5; // 5 seconds of energy
                        }
                    } else if (station.status === 'fault' && r < 0.1) {
                        newStatus = 'available';
                        newPower = 0;
                    } else if (station.status === 'offline' && r < 0.1) {
                        newStatus = 'available';
                    }

                    return {
                        ...station,
                        timestamp_utc: new Date().toISOString(),
                        status: newStatus,
                        power_kw: Math.floor(newPower),
                        session_id: newSessionId,
                        energy_kwh_session: newEnergy ? Number(newEnergy.toFixed(2)) : null,
                    };
                });
            });
        }, 5000);

        return () => clearInterval(interval);
    }, []);

    return data;
}
