import { NextResponse } from 'next/server';
import { getResults, addResult } from '@/lib/db';

export async function GET() {
    const results = await getResults();
    return NextResponse.json(results);
}

function isValidNumber(v: unknown): v is number {
    return typeof v === 'number' && !Number.isNaN(v) && Number.isFinite(v);
}

export async function POST(request: Request) {
    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
    }
    const { wpm, accuracy } = body as { wpm?: unknown; accuracy?: unknown };

    if (!isValidNumber(wpm) || !isValidNumber(accuracy)) {
        return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
    }
    if (wpm < 0 || wpm > 300 || accuracy < 0 || accuracy > 100) {
        return NextResponse.json({ error: 'Value out of range' }, { status: 400 });
    }

    const newResult = await addResult({ wpm, accuracy });
    return NextResponse.json(newResult);
}
