'use server';

import { headers } from 'next/headers';
import { connectToDatabase } from '@/database/mongoose';
import { Watchlist } from '@/database/models/watchlist.model';
import { getAuth } from '@/lib/better-auth/auth';

export async function getWatchlistSymbolsByEmail(email: string): Promise<string[]> {
  if (!email) return [];

  try {
    const mongoose = await connectToDatabase();
    const db = mongoose.connection.db;
    if (!db) throw new Error('MongoDB connection not found');

    // Better Auth stores users in the "user" collection
    const user = await db.collection('user').findOne<{ _id?: unknown; id?: string; email?: string }>({ email });

    if (!user) return [];

    const userId = (user.id as string) || String(user._id || '');
    if (!userId) return [];

    const items = await Watchlist.find({ userId }, { symbol: 1 }).lean();
    return items.map((i) => String(i.symbol));
  } catch (err) {
    console.error('getWatchlistSymbolsByEmail error:', err);
    return [];
  }
}

export async function isSymbolInWatchlist(symbol: string): Promise<boolean> {
  if (!symbol) return false;

  try {
    const reqHeaders = new Headers(await headers());
    const auth = await getAuth();
    const session = await auth.api.getSession({ headers: reqHeaders });
    if (!session?.user?.id) return false;

    await connectToDatabase();
    const existing = await Watchlist.exists({
      userId: session.user.id,
      symbol: symbol.trim().toUpperCase(),
    });
    return Boolean(existing);
  } catch (err) {
    console.error('isSymbolInWatchlist error:', err);
    return false;
  }
}

export async function toggleWatchlistSymbol({
  symbol,
  company,
}: {
  symbol: string;
  company: string;
}): Promise<{ success: boolean; isInWatchlist?: boolean; error?: string }> {
  const normalizedSymbol = symbol?.trim().toUpperCase();
  if (!normalizedSymbol) {
    return { success: false, error: 'Stock symbol is required' };
  }

  try {
    const reqHeaders = new Headers(await headers());
    const auth = await getAuth();
    const session = await auth.api.getSession({ headers: reqHeaders });
    if (!session?.user?.id) {
      return { success: false, error: 'Please sign in to update your watchlist' };
    }

    await connectToDatabase();
    const existing = await Watchlist.findOneAndDelete({
      userId: session.user.id,
      symbol: normalizedSymbol,
    });

    if (existing) {
      return { success: true, isInWatchlist: false };
    }

    await Watchlist.create({
      userId: session.user.id,
      symbol: normalizedSymbol,
      company: company?.trim() || normalizedSymbol,
    });

    return { success: true, isInWatchlist: true };
  } catch (err) {
    console.error('toggleWatchlistSymbol error:', err);
    return { success: false, error: 'Failed to update watchlist' };
  }
}
