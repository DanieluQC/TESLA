import { createContext, useContext, type ReactNode } from 'react';
import type { DeviceTelemetry } from '../types';
import { useTelemetry } from '../hooks/useTelemetry';
import { INITIAL_DATA } from '../lib/mockData';

interface TelemetryContextType {
    data: DeviceTelemetry[];
}

const TelemetryContext = createContext<TelemetryContextType | undefined>(undefined);

export function TelemetryProvider({ children }: { children: ReactNode }) {
    const data = useTelemetry(INITIAL_DATA);

    return (
        <TelemetryContext.Provider value={{ data }}>
            {children}
        </TelemetryContext.Provider>
    );
}

export function useTelemetryData() {
    const context = useContext(TelemetryContext);
    if (context === undefined) {
        throw new Error('useTelemetryData must be used within a TelemetryProvider');
    }
    return context;
}
