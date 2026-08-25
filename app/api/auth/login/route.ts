import { NextResponse } from 'next/server';
import { get, run } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { setSession } from '@/lib/auth';

export async function POST(req: Request) {
    try {
        const { email, password } = await req.json();
        if (!email || !password) {
            return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
        }

        const user = await get('SELECT * FROM users WHERE email = ?', [email]);
        if (!user) {
            return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
        }

        const isValid = await bcrypt.compare(password, user.password_hash);
        if (!isValid) {
            return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
        }

        await setSession({ id: user.id, email: user.email, role: user.role });
        return NextResponse.json({ success: true, user: { id: user.id, email: user.email, role: user.role } });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
