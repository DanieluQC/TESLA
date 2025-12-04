export interface DeviceTelemetry {
    station_id: string;
    connector_id: string;
    timestamp_utc: string; // ISO8601
    status: "available" | "occupied" | "fault" | "offline";
    power_kw: number;
    session_id: string | null;
    energy_kwh_session: number | null;
    lat: number;
    lng: number;
}

export interface DailyUsage {
    date: string; // YYYY-MM-DD
    hours_operational: number; // 0-24
    efficiency_score: number; // 0-100
}

export interface StationAnalytics {
    station_id: string;
    history: DailyUsage[];
    usage_profile: 'HIGH_TRAFFIC' | 'LOW_TRAFFIC' | 'STANDARD';
}

export interface PlanningRecommendation {
    station_id: string;
    type: 'EXPAND_CAPACITY' | 'NEW_SITE';
    utilization_rate: number;
    action_items: string[];
    justification: string;
    priority: 'CRITICAL' | 'HIGH' | 'MEDIUM';
}

export type UserRole = 'Admin' | 'Operator' | 'Analyst';
