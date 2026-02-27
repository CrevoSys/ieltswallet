import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb-client';

export async function GET() {
  try {
    await clientPromise;
    return NextResponse.json({ message: 'MongoDB connected successfully!' });
  } catch (error: unknown) {
    console.error('MongoDB connection error:', error);
    return NextResponse.json({ error: 'Failed to connect to MongoDB', details: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
  }
}
