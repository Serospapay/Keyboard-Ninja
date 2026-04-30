import fs from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';

const DB_PATH = path.join(process.cwd(), 'db.json');
const DB_TMP_PATH = `${DB_PATH}.tmp`;
let writeQueue: Promise<void> = Promise.resolve();

export interface Result {
    id: string;
    wpm: number;
    accuracy: number;
    date: string;
}

interface DB {
    results: Result[];
}

async function withWriteLock<T>(operation: () => Promise<T>): Promise<T> {
    const previous = writeQueue;
    let release: () => void = () => undefined;
    writeQueue = new Promise<void>((resolve) => {
        release = resolve;
    });

    await previous;
    try {
        return await operation();
    } finally {
        release();
    }
}

async function readDb(): Promise<DB> {
    const data = await fs.readFile(DB_PATH, 'utf-8');
    const parsed = JSON.parse(data) as DB;
    return { results: parsed.results ?? [] };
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
        const parsed = await readDb();
        return parsed.results ?? [];
    } catch {
        return [];
    }
}

export async function addResult(result: Omit<Result, 'id' | 'date'>): Promise<Result> {
    return withWriteLock(async () => {
        await ensureDb();
        const db = await readDb();
        const newResult: Result = {
            id: randomUUID(),
            date: new Date().toISOString(),
            ...result,
        };
        db.results.push(newResult);
        const content = JSON.stringify(db, null, 2);
        await fs.writeFile(DB_TMP_PATH, content, 'utf-8');
        await fs.rename(DB_TMP_PATH, DB_PATH);
        return newResult;
    });
}
