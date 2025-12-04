import { useState, useMemo, useRef, useEffect } from 'react';
import { Search, Bell, User, X, Moon, Sun, Languages } from 'lucide-react';
import { useTelemetryData } from '../context/TelemetryContext';
import { useTheme } from '../context/ThemeContext';
import { useNavigate } from 'react-router-dom';

export function Header() {
    const { data } = useTelemetryData();
    const { theme, toggleTheme, language, setLanguage, t } = useTheme();
    const navigate = useNavigate();
    const [query, setQuery] = useState('');
    const [showSuggestions, setShowSuggestions] = useState(false);
    const searchRef = useRef<HTMLDivElement>(null);

    const suggestions = useMemo(() => {
        if (!query) return [];
        return data.filter(station =>
            station.station_id.toLowerCase().includes(query.toLowerCase()) ||
            station.status.toLowerCase().includes(query.toLowerCase())
        ).slice(0, 5);
    }, [data, query]);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setShowSuggestions(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleSelect = (stationId: string) => {
        navigate(`/stations/${stationId}`);
        setQuery('');
        setShowSuggestions(false);
    };

    return (
        <header className="h-16 bg-slate-950 border-b border-slate-800 flex items-center justify-between px-6 sticky top-0 z-10 ml-0 md:ml-64">
            <div className="flex items-center gap-4 flex-1">
                <div className="relative w-full max-w-md hidden md:block" ref={searchRef}>
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                        type="text"
                        placeholder={t.header.searchPlaceholder}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 placeholder:text-slate-600"
                        value={query}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            setShowSuggestions(true);
                        }}
                        onFocus={() => setShowSuggestions(true)}
                    />
                    {query && (
                        <button
                            onClick={() => setQuery('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    )}

                    {/* Autocomplete Dropdown */}
                    {showSuggestions && query && (
                        <div className="absolute top-full left-0 right-0 mt-2 bg-slate-900 border border-slate-800 rounded-lg shadow-xl overflow-hidden z-50">
                            {suggestions.length > 0 ? (
                                <ul>
                                    {suggestions.map((station) => (
                                        <li key={station.station_id}>
                                            <button
                                                onClick={() => handleSelect(station.station_id)}
                                                className="w-full text-left px-4 py-3 hover:bg-slate-800 flex items-center justify-between group transition-colors"
                                            >
                                                <div>
                                                    <div className="font-medium text-slate-200 group-hover:text-emerald-400 transition-colors">
                                                        {station.station_id}
                                                    </div>
                                                    <div className="text-xs text-slate-500">
                                                        {t.header.connector} {station.connector_id}
                                                    </div>
                                                </div>
                                                <span className={`text-xs px-2 py-0.5 rounded capitalize ${station.status === 'available' ? 'bg-emerald-500/10 text-emerald-500' :
                                                        station.status === 'occupied' ? 'bg-amber-500/10 text-amber-500' :
                                                            station.status === 'fault' ? 'bg-rose-500/10 text-rose-500' :
                                                                'bg-slate-700 text-slate-400'
                                                    }`}>
                                                    {station.status}
                                                </span>
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <div className="p-4 text-sm text-slate-500 text-center">
                                    {t.header.noStationsFound}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <div className="flex items-center gap-4">
                {/* Language Toggle */}
                <button
                    onClick={() => setLanguage(language === 'en' ? 'es' : 'en')}
                    className="p-2 text-slate-400 hover:text-slate-100 transition-colors flex items-center gap-1"
                    title="Switch Language"
                >
                    <Languages className="w-5 h-5" />
                    <span className="text-xs font-bold uppercase">{language}</span>
                </button>

                {/* Theme Toggle */}
                <button
                    onClick={toggleTheme}
                    className="p-2 text-slate-400 hover:text-slate-100 transition-colors"
                    title="Toggle Theme"
                >
                    {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </button>

                <div className="h-8 w-px bg-slate-800 mx-2"></div>

                <button className="relative p-2 text-slate-400 hover:text-slate-100 transition-colors">
                    <Bell className="w-5 h-5" />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-slate-950"></span>
                </button>

                <div className="h-8 w-px bg-slate-800 mx-2"></div>

                <div className="flex items-center gap-3">
                    <div className="text-right hidden sm:block">
                        <div className="text-sm font-medium text-slate-100">{t.common.adminUser}</div>
                        <div className="text-xs text-slate-500">{t.common.networkAdmin}</div>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center">
                        <User className="w-5 h-5 text-slate-400" />
                    </div>
                </div>
            </div>
        </header>
    );
}
