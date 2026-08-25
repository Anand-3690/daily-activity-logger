import { NextResponse } from 'next/server';
import { query, run } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET(req: Request) {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const url = new URL(req.url);
    const date = url.searchParams.get('date');
    const month = url.searchParams.get('month'); // YYYY-MM
    
    let logs = [];
    if (date) {
        logs = await query(
            'SELECT l.*, c.name as category_name, c.color_code, c.icon FROM daily_logs l LEFT JOIN categories c ON l.category_id = c.id WHERE l.user_id = ? AND l.log_date LIKE ?',
            [session.userId, `${date}%`]
        );
    } else if (month) {
        logs = await query(
            'SELECT l.*, c.name as category_name, c.color_code, c.icon FROM daily_logs l LEFT JOIN categories c ON l.category_id = c.id WHERE l.user_id = ? AND l.log_date LIKE ? ORDER BY l.log_date DESC',
            [session.userId, `${month}%`]
        );
    } else {
        logs = await query(
            'SELECT l.*, c.name as category_name, c.color_code, c.icon FROM daily_logs l LEFT JOIN categories c ON l.category_id = c.id WHERE l.user_id = ? ORDER BY l.log_date DESC',
            [session.userId]
        );
    }
    
    return NextResponse.json(logs);
}

export async function POST(req: Request) {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { category_id, log_date, notes, status, photo_url } = await req.json();
    
    await run(
        'INSERT INTO daily_logs (user_id, category_id, log_date, notes, status, photo_url) VALUES (?, ?, ?, ?, ?, ?)',
        [session.userId, category_id, log_date, notes, status || 'Present', photo_url || null]
    );

    return NextResponse.json({ success: true });
}

export async function DELETE(req: Request) {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const url = new URL(req.url);
    const id = url.searchParams.get('id');

    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    await run('DELETE FROM daily_logs WHERE id = ? AND user_id = ?', [id, session.userId]);

    return NextResponse.json({ success: true });
}
