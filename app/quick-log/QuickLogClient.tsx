'use client';
import { useSearchParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Check, X, ArrowLeft } from 'lucide-react';
import { DateTime } from 'luxon';

export default function QuickLogClient() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const categoryId = searchParams?.get('category_id');
    const dateParam = searchParams?.get('date');
    const [categories, setCategories] = useState<any[]>([]);
    const [mounted, setMounted] = useState(false);
    
    // Default to today if dateParam is missing
    const today = mounted ? DateTime.now().toFormat('yyyy-MM-dd') : '';
    const logDate = dateParam || today;

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setMounted(true);
        fetch('/api/categories')
            .then(res => res.json())
             
            .then(data => setCategories(data));
    }, []);

    const handleLog = async (status: string, catId: number) => {
        await fetch('/api/logs', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                category_id: catId,
                log_date: logDate,
                status,
                notes: `Quick logged via ${status === 'Present' ? 'Yes' : 'No'}`
            })
        });
        router.push('/');
        router.refresh();
    };

    if (!mounted) return null;

    if (!categoryId) {
        return (
            <div className="w-full max-w-md bg-white p-6 rounded-[32px] shadow-2xl shadow-slate-200/50 border-[4px] border-slate-50">
                <div className="flex items-center mb-8">
                    <button onClick={() => router.back()} className="mr-4 w-10 h-10 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 hover:text-slate-900 transition-colors">
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h1 className="text-xl font-black text-slate-900 tracking-tight">Select Activity</h1>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.1em] mt-1">For {DateTime.fromISO(logDate).toFormat('MMM dd, yyyy')}</p>
                    </div>
                </div>
                <div className="space-y-3">
                    {categories.map(cat => (
                        <div key={cat.id} className="flex justify-between items-center p-3 pl-4 bg-slate-50 border border-slate-100 rounded-[24px]">
                            <span className="font-bold text-slate-800 text-sm">{cat.name}</span>
                            <div className="flex space-x-2">
                                <button onClick={() => handleLog('Absent', cat.id)} className="w-12 h-12 rounded-[16px] bg-white border border-slate-100 text-rose-500 flex items-center justify-center shadow-sm hover:bg-rose-50 transition-colors">
                                    <X size={20} />
                                </button>
                                <button onClick={() => handleLog('Present', cat.id)} className="w-12 h-12 rounded-[16px] bg-white border border-slate-100 text-emerald-500 flex items-center justify-center shadow-sm hover:bg-emerald-50 transition-colors">
                                    <Check size={20} />
                                </button>
                            </div>
                        </div>
                    ))}
                    {categories.length === 0 && <p className="text-slate-400 text-center font-bold text-sm py-4">No categories found.</p>}
                </div>
            </div>
        );
    }

    const category = categories.find(c => c.id.toString() === categoryId);

    return (
        <div className="w-full max-w-sm text-center px-4">
            <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Did you complete</h2>
            <h1 className="text-4xl font-black text-slate-900 mb-12 tracking-tight">{category ? category.name : 'this activity'}?</h1>
            
            <div className="flex flex-col space-y-4">
                <button
                    onClick={() => handleLog('Present', Number(categoryId))}
                    className="w-full py-5 bg-indigo-600 text-white rounded-[24px] text-lg font-bold shadow-xl shadow-indigo-200 hover:bg-indigo-700 active:scale-95 transition-all flex justify-center items-center"
                >
                    <Check size={24} className="mr-2" /> Present / Yes
                </button>
                <button
                    onClick={() => handleLog('Absent', Number(categoryId))}
                    className="w-full py-5 bg-white border-2 border-slate-100 text-slate-600 rounded-[24px] text-lg font-bold shadow-sm hover:border-slate-200 active:scale-95 transition-all flex justify-center items-center"
                >
                    <X size={24} className="mr-2" /> Absent / No
                </button>
                
                <button onClick={() => router.push('/')} className="text-[12px] text-slate-400 font-bold pt-6 uppercase tracking-[0.1em] hover:text-slate-600 transition-colors">
                    Skip for now
                </button>
            </div>
        </div>
    );
}
