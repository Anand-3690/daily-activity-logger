import { NextResponse } from 'next/server';
import { run } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function POST(req: Request) {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const subscription = await req.json();
    
    // Convert subscription object to JSON string
    const subJson = JSON.stringify(subscription);
    
    // Optional: Check if already exists to avoid duplicates
    await run(
        'INSERT INTO push_subscriptions (user_id, subscription_json) VALUES (?, ?)',
        [session.userId, subJson]
    );

    return NextResponse.json({ success: true });
}
