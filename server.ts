import express from 'express';
import next from 'next';
import { parse } from 'url';
import webpush from 'web-push';
import bcrypt from 'bcryptjs';
import { DateTime } from 'luxon';
import fs from 'fs';
import path from 'path';

// Load DB inside so that it doesn't break if db is not ready
import { getDb, run, get, query } from './lib/db';

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = parseInt(process.env.PORT || '3000', 10);
const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

async function initDB() {
    await run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE,
        password_hash TEXT,
        role TEXT
    )`);

    await run(`CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        name TEXT,
        color_code TEXT,
        icon TEXT,
        is_active BOOLEAN DEFAULT 1,
        reminder_time TEXT
    )`);

    await run(`CREATE TABLE IF NOT EXISTS daily_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        log_date TEXT,
        category_id INTEGER,
        notes TEXT,
        photo_url TEXT,
        status TEXT
    )`);

    await run(`CREATE TABLE IF NOT EXISTS push_subscriptions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        subscription_json TEXT
    )`);

    await run(`CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT
    )`);

    // Insert super admin
    const adminEmail = 'bhulkuas@gmail.com';
    const existingAdmin = await get('SELECT id FROM users WHERE email = ?', [adminEmail]);
    if (!existingAdmin) {
        const hash = await bcrypt.hash('Admin123!', 10);
        await run('INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)', [adminEmail, hash, 'super_admin']);
        const adminData = await get('SELECT id FROM users WHERE email = ?', [adminEmail]);
        const adminId = adminData.id;
        
        // Seed default category
        await run('INSERT INTO categories (user_id, name, color_code, icon, is_active) VALUES (?, ?, ?, ?, ?)', 
            [adminId, 'Guru Prasangs & Texts', '#fbbf24', 'book', 1]);
    }

    // Initialize VAPID Keys
    let vapidPublic = await get('SELECT value FROM settings WHERE key = ?', ['vapid_public']);
    let vapidPrivate = await get('SELECT value FROM settings WHERE key = ?', ['vapid_private']);
    
    if (!vapidPublic || !vapidPrivate) {
        const vapidKeys = webpush.generateVAPIDKeys();
        await run('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', ['vapid_public', vapidKeys.publicKey]);
        await run('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', ['vapid_private', vapidKeys.privateKey]);
        vapidPublic = { value: vapidKeys.publicKey };
        vapidPrivate = { value: vapidKeys.privateKey };
    }

    webpush.setVapidDetails(
        'mailto:bhulkuas@gmail.com',
        vapidPublic.value,
        vapidPrivate.value
    );
}

function startCron() {
    setInterval(async () => {
        try {
            const now = DateTime.now().setZone('Asia/Kolkata');
            const currentTime = now.toFormat('HH:mm');
            
            // Check for any categories with a reminder_time that matches currentTime
            const categoriesToRemind = await query(
                'SELECT * FROM categories WHERE reminder_time = ? AND is_active = 1', 
                [currentTime]
            );

            for (const category of categoriesToRemind) {
                const subs = await query('SELECT * FROM push_subscriptions WHERE user_id = ?', [category.user_id]);
                
                for (const sub of subs) {
                    try {
                        const subscription = JSON.parse(sub.subscription_json);
                        const payload = JSON.stringify({
                            title: 'Time to Log Activity',
                            body: `Did you complete: ${category.name}?`,
                            url: `/quick-log?category_id=${category.id}`
                        });
                        
                        await webpush.sendNotification(subscription, payload);
                    } catch (pushErr: any) {
                        if (pushErr.statusCode === 410 || pushErr.statusCode === 404) {
                            await run('DELETE FROM push_subscriptions WHERE id = ?', [sub.id]);
                        } else {
                            console.error('Push error:', pushErr);
                        }
                    }
                }
            }
        } catch (err) {
            console.error('Cron job error:', err);
        }
    }, 60000);
}

app.prepare().then(async () => {
    try {
        const uploadDir = path.join(process.cwd(), 'public', 'uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        await initDB();
        startCron();
    } catch(err) {
        console.error("Initialization failed:", err);
    }
    
    const server = express();

    // Public VAPID key endpoint
    server.get('/api/vapidPublicKey', async (req, res) => {
        try {
            const row = await get('SELECT value FROM settings WHERE key = ?', ['vapid_public']);
            if (row) {
                res.status(200).send(row.value);
            } else {
                res.status(500).json({ error: 'Key not found' });
            }
        } catch(err) {
            res.status(500).json({ error: 'Server error' });
        }
    });

    server.all(/.*/, (req, res) => {
        const parsedUrl = parse(req.url!, true);
        handle(req, res, parsedUrl);
    });

    server.listen(port, () => {
        console.log(`> Ready on http://${hostname}:${port}`);
    });
});
