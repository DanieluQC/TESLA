import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Map, Activity, BarChart3, GitPullRequest } from 'lucide-react';
import { cn } from '../lib/utils';
import { useTheme } from '../context/ThemeContext';

export function Sidebar() {
    const { t } = useTheme();

    const navItems = [
        { icon: LayoutDashboard, label: t.sidebar.overview, path: '/' },
        { icon: Map, label: t.sidebar.mapExplorer, path: '/map' },
        { icon: Activity, label: t.sidebar.liveOps, path: '/ops' },
        { icon: BarChart3, label: t.sidebar.analytics, path: '/analytics' },
        { icon: GitPullRequest, label: t.sidebar.planning, path: '/planning' },
    ];

    return (
        <aside className="w-64 bg-slate-950 border-r border-slate-800 flex flex-col h-screen fixed left-0 top-0 z-20 hidden md:flex">
            <div className="p-6 flex items-center justify-center gap-3 border-b border-slate-800">
                <div className="text-slate-100">
                    <img
                        src="/tesla-logo-png.png"
                        alt="Tesla Motors"
                        className="h-12 w-auto"
                    />
                </div>
            </div>

            <nav className="flex-1 py-6 px-3 space-y-1">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            cn(
                                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                                isActive
                                    ? "bg-slate-900 text-emerald-500 shadow-sm shadow-emerald-500/10 border border-slate-800"
                                    : "text-slate-400 hover:text-slate-100 hover:bg-slate-900/50"
                            )
                        }
                    >
                        <item.icon className="w-5 h-5" />
                        {item.label}
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-slate-800">
                <div className="bg-slate-900 rounded-lg p-3 border border-slate-800">
                    <div className="text-xs font-medium text-slate-400 mb-2">{t.common.systemStatus}</div>
                    <div className="flex items-center gap-2 text-sm text-emerald-500">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                        </span>
                        {t.common.operational}
                    </div>
                </div>
            </div>
        </aside>
    );
}
