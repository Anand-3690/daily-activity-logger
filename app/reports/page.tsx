import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import ReportsClient from './ReportsClient';

export default async function ReportsPage() {
    const session = await getSession();
    if (!session) {
        redirect('/login');
    }

    return (
        <main className="h-full flex flex-col">
            <ReportsClient />
        </main>
    );
}
