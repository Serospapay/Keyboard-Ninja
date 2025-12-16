import fs from 'fs';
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

// Initialize DB if not exists
if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify({ results: [] }, null, 2));
}

export const getResults = (): Result[] => {
    try {
        const data = fs.readFileSync(DB_PATH, 'utf-8');
        return JSON.parse(data).results;
    } catch {
        return [];
    }
};

export const addResult = (result: Omit<Result, 'id' | 'date'>) => {
    const db = JSON.parse(fs.readFileSync(DB_PATH, 'utf-8')) as DB;
    const newResult: Result = {
        id: Math.random().toString(36).substr(2, 9),
        date: new Date().toISOString(),
        ...result,
    };

    db.results.push(newResult);
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
    return newResult;
};
