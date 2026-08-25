'use client';
import { useState, useEffect } from 'react';
import { Plus, Trash2, Bell } from 'lucide-react';

export default function CategoriesClient() {
    const [categories, setCategories] = useState<any[]>([]);
    const [showForm, setShowForm] = useState(false);
    
    // Form state
    const [name, setName] = useState('');
    const [color, setColor] = useState('#3b82f6');
    const [enableReminder, setEnableReminder] = useState(false);
    const [reminderTime, setReminderTime] = useState('09:00');

    const fetchCategories = async () => {
        const res = await fetch('/api/categories');
        if (res.ok) setCategories(await res.json());
    };

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchCategories();
     
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        // Push subscription request if enabling reminder
        if (enableReminder && 'serviceWorker' in navigator && 'PushManager' in window) {
            try {
                const reg = await navigator.serviceWorker.ready;
                const response = await fetch('/api/vapidPublicKey');
                const vapidPublicKey = await response.text();
                const convertedVapidKey = urlBase64ToUint8Array(vapidPublicKey);

                const subscription = await reg.pushManager.subscribe({
                    userVisibleOnly: true,
                    applicationServerKey: convertedVapidKey
                });

                await fetch('/api/push/subscribe', {
                    method: 'POST',
                    body: JSON.stringify(subscription),
                    headers: { 'Content-Type': 'application/json' }
                });
            } catch (err) {
                console.error('Push subscription failed:', err);
            }
        }

        await fetch('/api/categories', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name,
                color_code: color,
                icon: 'activity',
                reminder_time: enableReminder ? reminderTime : null
            })
        });
        
        setShowForm(false);
        setName('');
        setEnableReminder(false);
        fetchCategories();
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Remove this category?')) return;
        await fetch(`/api/categories?id=${id}`, { method: 'DELETE' });
        fetchCategories();
    };

    return (
        <div className="h-full flex flex-col relative">
            <div className="px-6 py-4 shrink-0">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Categories</h1>
                        <p className="text-slate-400 text-xs font-medium">Manage tracking labels</p>
                    </div>
                    <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5Z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/></svg>
                    </div>
                </div>
            </div>

            <div className="flex-1 px-6 space-y-4 overflow-y-auto pb-24">
            {!showForm ? (
                <>
                    <button
                        onClick={() => setShowForm(true)}
                        className="w-full bg-indigo-50/50 p-4 rounded-[24px] border border-dashed border-indigo-200 flex items-center justify-center text-indigo-500 hover:bg-indigo-50 transition-colors font-bold mb-6"
                    >
                        <Plus size={20} className="mr-2" />
                        <span className="text-[12px] uppercase tracking-[0.1em]">Add Category</span>
                    </button>

                    <div className="space-y-4">
                        {categories.map(cat => (
                            <div key={cat.id} className="bg-slate-50 p-4 rounded-[24px] border border-slate-100 flex items-center justify-between group hover:bg-white hover:shadow-md transition-all">
                                <div className="flex items-center space-x-4">
                                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm" style={{ backgroundColor: cat.color_code || '#cbd5e1' }}>
                                        <div className="w-4 h-4 bg-white/50 rounded-full"></div>
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-800 text-sm">{cat.name}</h3>
                                        {cat.reminder_time && (
                                            <p className="text-[10px] text-slate-500 flex items-center mt-1 font-medium">
                                                <Bell size={12} className="mr-1 text-slate-400" />
                                                Daily at {cat.reminder_time}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <button onClick={() => handleDelete(cat.id)} className="p-2 text-slate-300 hover:text-red-500 transition-colors">
                                    <Trash2 size={20} />
                                </button>
                            </div>
                        ))}
                    </div>
                </>
            ) : (
                <div className="bg-white p-6 rounded-[24px] border border-slate-100 shadow-xl shadow-slate-200/50">
                    <h2 className="text-lg font-black text-slate-900 mb-6 tracking-tight">New Category</h2>
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.1em] mb-2">Name</label>
                            <input
                                type="text"
                                required
                                value={name}
                                onChange={e => setName(e.target.value)}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none font-medium text-slate-900 transition-all text-sm"
                                placeholder="e.g. Morning Jog"
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.1em] mb-2">Color</label>
                            <input
                                type="color"
                                value={color}
                                onChange={e => setColor(e.target.value)}
                                className="w-full h-12 p-1 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer"
                            />
                        </div>
                        
                        <div className="pt-4 border-t border-slate-100">
                            <label className="flex items-center space-x-3 cursor-pointer group">
                                <input
                                    type="checkbox"
                                    checked={enableReminder}
                                    onChange={e => setEnableReminder(e.target.checked)}
                                    className="w-5 h-5 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500 transition-all"
                                />
                                <span className="text-sm font-bold text-slate-700 group-hover:text-slate-900 transition-colors">Enable Daily Reminder</span>
                            </label>
                        </div>

                        {enableReminder && (
                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.1em] mb-2">Time</label>
                                <input
                                    type="time"
                                    required
                                    value={reminderTime}
                                    onChange={e => setReminderTime(e.target.value)}
                                    className="w-full px-4 py-3 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-medium text-slate-900 text-sm"
                                />
                                <p className="text-[10px] font-bold text-slate-400 mt-2">Make sure you allow notifications.</p>
                            </div>
                        )}

                        <div className="flex space-x-3 pt-4">
                            <button type="submit" className="flex-1 bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 text-sm">
                                Save
                            </button>
                            <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-slate-100 text-slate-700 font-bold py-3 rounded-xl hover:bg-slate-200 transition-all text-sm">
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}
            </div>
        </div>
    );
}

function urlBase64ToUint8Array(base64String: string) {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
        .replace(/\-/g, '+')
        .replace(/_/g, '/');

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
}
