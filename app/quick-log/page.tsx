import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import QuickLogClient from './QuickLogClient';

export default async function QuickLogPage() {
    const session = await getSession();
    if (!session) {
        redirect('/login');
    }

    return (
        <main className="h-full flex flex-col items-center justify-center p-4">
            <QuickLogClient />
        </main>
    );
}
