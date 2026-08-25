'use client';
import { useState, useEffect } from 'react';
import { DateTime } from 'luxon';
import { Plus, Trash2, CheckCircle2, XCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function DashboardClient() {
    const [selectedDate, setSelectedDate] = useState('');
    const [logs, setLogs] = useState<any[]>([]);
    const [mounted, setMounted] = useState(false);
    const router = useRouter();

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSelectedDate(DateTime.now().toFormat('yyyy-MM-dd'));
         
        setMounted(true);
    }, []);

    const fetchLogs = async () => {
        if (!selectedDate) return;
        const res = await fetch(`/api/logs?date=${selectedDate}`);
        if (res.ok) {
            const data = await res.json();
            setLogs(data);
        }
    };

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchLogs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedDate]);

    const handleDelete = async (id: number) => {
        if (!confirm('Delete this log?')) return;
        await fetch(`/api/logs?id=${id}`, { method: 'DELETE' });
        fetchLogs();
    };

    if (!mounted) return null;

    return (
        <div className="h-full flex flex-col relative">
            <div className="px-6 py-4">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Activity Log</h1>
                        <p className="text-slate-400 text-xs font-medium">{DateTime.fromISO(selectedDate).toFormat('EEEE, d MMMM')}</p>
                    </div>
                    <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                    </div>
                </div>
            </div>

            <div className="flex px-6 gap-3 overflow-x-auto mb-4 scroll-smooth pb-2 shrink-0">
                {[-2, -1, 0, 1, 2].map((offset) => {
                    const d = DateTime.now().plus({ days: offset });
                    const isSelected = d.toFormat('yyyy-MM-dd') === selectedDate;
                    return (
                        <button
                            key={offset}
                            onClick={() => setSelectedDate(d.toFormat('yyyy-MM-dd'))}
                            className={`flex flex-col items-center min-w-[54px] py-3 rounded-2xl transition-all ${
                                isSelected 
                                ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100' 
                                : 'text-slate-400 border border-transparent hover:bg-slate-100'
                            }`}
                        >
                            <span className="text-[10px] font-bold uppercase">{d.toFormat('EEE')}</span>
                            <span className="text-sm font-black">{d.toFormat('dd')}</span>
                        </button>
                    );
                })}
            </div>

            <div className="flex-1 px-6 space-y-4 overflow-y-auto pb-24">
                <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Timeline</span>
                    <span className="text-[9px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full font-bold">{logs.length} Records</span>
                </div>
                {logs.length === 0 ? (
                    <div className="bg-indigo-50/50 p-4 rounded-[24px] border border-dashed border-indigo-200 flex items-center justify-center text-indigo-400">
                        <p className="text-[10px] font-bold">No activities logged today</p>
                    </div>
                ) : (
                    logs.map(log => (
                        <div key={log.id} className="bg-slate-50 p-4 rounded-[24px] border border-slate-100 flex items-start gap-4 hover:bg-white hover:shadow-md transition-all relative group">
                            <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-sm" style={{ backgroundColor: log.color_code || '#cbd5e1' }}>
                                {log.status === 'Present' ? '✅' : '❌'}
                            </div>
                            <div className="flex-1">
                                <div className="flex justify-between items-center mb-1">
                                    <h3 className="font-bold text-slate-800 text-sm">{log.category_name}</h3>
                                    <span className="text-[9px] font-bold text-slate-400 bg-white px-1.5 py-0.5 rounded border border-slate-100">
                                        {log.status}
                                    </span>
                                </div>
                                {log.notes && (
                                    <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-2">{log.notes}</p>
                                )}
                            </div>
                            <button onClick={() => handleDelete(log.id)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Trash2 size={16} />
                            </button>
                        </div>
                    ))
                )}
            </div>

            <div className="absolute bottom-6 right-6">
                <button
                    onClick={() => router.push(`/quick-log?date=${selectedDate}`)}
                    className="w-14 h-14 bg-indigo-600 rounded-[22px] shadow-2xl shadow-indigo-300 flex items-center justify-center text-white"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                </button>
            </div>
        </div>
    );
}
