import type { StationAnalytics, PlanningRecommendation } from '../types';
import { translations, type Language } from './translations';

export function generateRecommendations(analytics: StationAnalytics[], language: Language = 'en'): PlanningRecommendation[] {
    // Filter for high traffic stations
    const criticalStations = analytics.filter(s => s.usage_profile === 'HIGH_TRAFFIC');
    const t = translations[language].planning;

    return criticalStations.map(station => {
        // Calculate average utilization from history
        const totalHours = station.history.reduce((acc, curr) => acc + curr.hours_operational, 0);
        const avgDailyHours = totalHours / station.history.length;
        const utilizationRate = (avgDailyHours / 24) * 100;

        // Simulate physical feasibility (random for mock purposes)
        const canExpand = Math.random() > 0.5;

        if (canExpand) {
            return {
                station_id: station.station_id,
                type: 'EXPAND_CAPACITY',
                utilization_rate: utilizationRate,
                priority: utilizationRate > 80 ? 'CRITICAL' : 'HIGH',
                action_items: [
                    t.actions.installStalls,
                    t.actions.upgradePower,
                    t.actions.replaceUnits
                ],
                justification: t.expandJustification
            } as PlanningRecommendation;
        } else {
            return {
                station_id: station.station_id,
                type: 'NEW_SITE',
                utilization_rate: utilizationRate,
                priority: utilizationRate > 80 ? 'CRITICAL' : 'HIGH',
                action_items: [
                    t.actions.analyzeRadius,
                    t.actions.findLocations,
                    t.actions.reduceQueues
                ],
                justification: t.newSiteJustification
            } as PlanningRecommendation;
        }
    }).sort((a, b) => b.utilization_rate - a.utilization_rate);
}
