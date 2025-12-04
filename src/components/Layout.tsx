import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

export function Layout() {
    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500/30">
            <Sidebar />
            <Header />
            <main className="md:ml-64 min-h-[calc(100vh-4rem)]">
                <Outlet />
            </main>
        </div>
    );
}
