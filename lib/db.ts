import { createClient } from "@libsql/client";
import path from "path";

let dbInstance: any = null;

export const getDb = () => {
    if (!dbInstance) {
        const dbPath = path.join(process.cwd(), 'local-app.db');
        dbInstance = createClient({
            url: `file:${dbPath}`,
        });
    }
    return dbInstance;
};

export const query = async (sql: string, args: any[] = []): Promise<any[]> => {
    const rs = await getDb().execute({ sql, args });
    return rs.rows as any[];
};

export const run = async (sql: string, args: any[] = []) => {
    await getDb().execute({ sql, args });
};

export const get = async (sql: string, args: any[] = []): Promise<any> => {
    const rs = await getDb().execute({ sql, args });
    return (rs.rows[0] as any) || null;
};
