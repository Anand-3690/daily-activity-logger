'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, List, PieChart, LogOut } from 'lucide-react';

export default function Navbar() {
    const pathname = usePathname();
    const router = useRouter();

    if (!pathname || pathname === '/login' || pathname.startsWith('/quick-log')) return null;

    const handleLogout = async () => {
        await fetch('/api/auth/logout', { method: 'POST' });
        router.push('/login');
    };

    return (
        <nav className="h-20 bg-white border-t border-slate-100 px-8 flex justify-between items-center z-10 shrink-0">
            <Link href="/" className="flex flex-col items-center gap-1">
                <div className={`w-6 h-6 flex justify-center items-center ${pathname === '/' ? 'text-indigo-600' : 'text-slate-300'}`}>
                    <Home size={20} />
                </div>
                <span className={`text-[10px] font-bold ${pathname === '/' ? 'text-indigo-600' : 'text-slate-300'}`}>Home</span>
            </Link>
            <Link href="/categories" className="flex flex-col items-center gap-1">
                <div className={`w-6 h-6 flex justify-center items-center ${pathname === '/categories' ? 'text-indigo-600' : 'text-slate-300'}`}>
                    <List size={20} />
                </div>
                <span className={`text-[10px] font-bold ${pathname === '/categories' ? 'text-indigo-600' : 'text-slate-300'}`}>Categories</span>
            </Link>
            <Link href="/reports" className="flex flex-col items-center gap-1">
                <div className={`w-6 h-6 flex justify-center items-center ${pathname === '/reports' ? 'text-indigo-600' : 'text-slate-300'}`}>
                    <PieChart size={20} />
                </div>
                <span className={`text-[10px] font-bold ${pathname === '/reports' ? 'text-indigo-600' : 'text-slate-300'}`}>Reports</span>
            </Link>
            <button onClick={handleLogout} className="flex flex-col items-center gap-1">
                <div className="w-6 h-6 flex justify-center items-center text-slate-300 hover:text-indigo-600 transition-colors">
                    <LogOut size={20} />
                </div>
                <span className="text-[10px] font-bold text-slate-300">Logout</span>
            </button>
        </nav>
    );
}
