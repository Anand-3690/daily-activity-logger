import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import CategoriesClient from './CategoriesClient';

export default async function CategoriesPage() {
    const session = await getSession();
    if (!session) {
        redirect('/login');
    }

    return (
        <main className="h-full flex flex-col">
            <CategoriesClient />
        </main>
    );
}
