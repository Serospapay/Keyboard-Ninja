import fs from 'fs/promises';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'db.json');

export interface Result {
    id: string;
    wpm: number;
    accuracy: number;
    date: string;
}

interface DB {
    results: Result[];
}

async function ensureDb(): Promise<void> {
    try {
        await fs.access(DB_PATH);
    } catch {
        await fs.writeFile(DB_PATH, JSON.stringify({ results: [] }, null, 2));
    }
}

export async function getResults(): Promise<Result[]> {
    await ensureDb();
    try {
        const data = await fs.readFile(DB_PATH, 'utf-8');
        const parsed = JSON.parse(data) as DB;
        return parsed.results ?? [];
    } catch {
        return [];
    }
}

export async function addResult(result: Omit<Result, 'id' | 'date'>): Promise<Result> {
    await ensureDb();
    const data = await fs.readFile(DB_PATH, 'utf-8');
    const db = JSON.parse(data) as DB;
    const newResult: Result = {
        id: Math.random().toString(36).substring(2, 11),
        date: new Date().toISOString(),
        ...result,
    };
    db.results = db.results ?? [];
    db.results.push(newResult);
    await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2));
    return newResult;
}
