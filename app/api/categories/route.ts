import { NextResponse } from 'next/server';
import { query, run, get } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const categories = await query('SELECT * FROM categories WHERE user_id = ? AND is_active = 1', [session.userId]);
    return NextResponse.json(categories);
}

export async function POST(req: Request) {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { name, color_code, icon, reminder_time } = await req.json();
    
    await run(
        'INSERT INTO categories (user_id, name, color_code, icon, is_active, reminder_time) VALUES (?, ?, ?, ?, 1, ?)',
        [session.userId, name, color_code, icon, reminder_time || null]
    );

    return NextResponse.json({ success: true });
}

export async function DELETE(req: Request) {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const url = new URL(req.url);
    const id = url.searchParams.get('id');

    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    // Soft delete
    await run('UPDATE categories SET is_active = 0 WHERE id = ? AND user_id = ?', [id, session.userId]);

    return NextResponse.json({ success: true });
}
