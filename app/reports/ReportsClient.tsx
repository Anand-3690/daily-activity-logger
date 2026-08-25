'use client';
import { useState, useEffect, useRef } from 'react';
import { DateTime } from 'luxon';
import { Download, CheckCircle2, XCircle } from 'lucide-react';

export default function ReportsClient() {
    const [monthStr, setMonthStr] = useState('');
    const [logs, setLogs] = useState<any[]>([]);
    const [isGenerating, setIsGenerating] = useState(false);
    const [mounted, setMounted] = useState(false);
    const reportRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setMonthStr(DateTime.now().toFormat('yyyy-MM'));
         
        setMounted(true);
    }, []);

    useEffect(() => {
        const fetchMonthLogs = async () => {
            if (!monthStr) return;
            const res = await fetch(`/api/logs?month=${monthStr}`);
            if (res.ok) setLogs(await res.json());
        };
         
        fetchMonthLogs();
     
    }, [monthStr]);

    const handleDownloadPdf = async () => {
        if (!reportRef.current) return;
        setIsGenerating(true);
        try {
            // const html2canvas = (await import('html2canvas')).default;
            // const jsPDF = (await import('jspdf')).default;
            // const canvas = await html2canvas(reportRef.current, { scale: 2 });
            // const imgData = canvas.toDataURL('image/png');
            // const pdf = new jsPDF('p', 'mm', 'a4');
            // const pdfWidth = pdf.internal.pageSize.getWidth();
            // const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
            // pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            // pdf.save(`Activity-Report-${monthStr}.pdf`);

        } catch (error) {
            console.error('Failed to generate PDF', error);
        }
        setIsGenerating(false);
    };

    // Group logs by Date
    const grouped = logs.reduce((acc: any, log: any) => {
        const d = log.log_date;
        if (!acc[d]) acc[d] = [];
        acc[d].push(log);
        return acc;
    }, {});

    const sortedDates = Object.keys(grouped).sort().reverse();

    if (!mounted) return null;

    return (
        <div className="h-full flex flex-col relative">
            <div className="px-6 py-4 shrink-0">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Reports</h1>
                        <p className="text-slate-400 text-xs font-medium">Monthly summary</p>
                    </div>
                    <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>
                    </div>
                </div>
            </div>

            <div className="px-6 mb-4 shrink-0 flex gap-3">
                <input
                    type="month"
                    value={monthStr}
                    onChange={(e) => setMonthStr(e.target.value)}
                    className="flex-1 bg-white border border-slate-100 rounded-2xl px-4 py-3 text-sm font-bold text-slate-700 shadow-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                />
                <button
                    onClick={handleDownloadPdf}
                    disabled={isGenerating || logs.length === 0}
                    className="w-12 h-12 shrink-0 bg-indigo-50/50 rounded-2xl flex items-center justify-center text-indigo-500 border border-dashed border-indigo-200 hover:bg-indigo-50 transition-colors disabled:opacity-50"
                >
                    <Download size={20} />
                </button>
            </div>

            <div className="flex-1 px-6 overflow-y-auto pb-24">
                <div className="bg-white rounded-[24px] border border-slate-100 shadow-xl shadow-slate-200/50 p-6" ref={reportRef}>
                    <div className="mb-6 text-center border-b border-slate-100 pb-4">
                        <h2 className="text-xl font-black text-slate-900 tracking-tight">Monthly Report</h2>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.1em] mt-1">{DateTime.fromFormat(monthStr, 'yyyy-MM').toFormat('MMMM yyyy')}</p>
                    </div>

                    {sortedDates.length === 0 ? (
                        <div className="bg-slate-50 p-4 rounded-[24px] flex items-center justify-center text-slate-400">
                            <p className="text-[10px] font-bold">No activities logged this month</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {sortedDates.map((date: string) => (
                                <div key={date}>
                                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em] mb-3">
                                        {DateTime.fromFormat(date, 'yyyy-MM-dd').toFormat('ccc, MMM dd, yyyy')}
                                    </h3>
                                    <div className="space-y-3">
                                        {grouped[date].map((log: any) => (
                                            <div key={log.id} className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex items-center justify-between">
                                                <div className="flex items-center space-x-3">
                                                    <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-white shadow-sm" style={{ color: log.color_code || '#cbd5e1' }}>
                                                        {log.status === 'Present' ? <CheckCircle2 size={16} className="text-emerald-500" /> : <XCircle size={16} className="text-rose-500" />}
                                                    </div>
                                                    <span className="font-bold text-slate-800 text-sm">{log.category_name}</span>
                                                </div>
                                                {log.notes && log.notes !== 'Quick logged via Yes' && log.notes !== 'Quick logged via No' && (
                                                    <span className="text-[10px] text-slate-500 font-medium italic max-w-[40%] truncate">{log.notes}</span>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
