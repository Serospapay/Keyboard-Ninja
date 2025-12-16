import { NextResponse } from 'next/server';
import { getResults, addResult } from '@/lib/db';

export async function GET() {
    const results = getResults();
    return NextResponse.json(results);
}

export async function POST(request: Request) {
    const body = await request.json();
    const { wpm, accuracy } = body;

    if (typeof wpm !== 'number' || typeof accuracy !== 'number') {
        return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
    }

    const newResult = addResult({ wpm, accuracy });
    return NextResponse.json(newResult);
}
