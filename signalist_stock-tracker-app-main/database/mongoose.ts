import dns from 'node:dns';
import mongoose from 'mongoose';

declare global {
    var mongooseCache: {
        conn: typeof mongoose | null;
        promise: Promise<typeof mongoose> | null;
    } | undefined;
}

let cached = global.mongooseCache;

if (!cached) {
    cached = global.mongooseCache = { conn: null, promise: null };
}

const connectWithDnsFallback = async (uri: string) => {
    const options = {
        bufferCommands: false,
        serverSelectionTimeoutMS: 10000,
        maxPoolSize: 10,
    };

    try {
        return await mongoose.connect(uri, options);
    } catch (err) {
        const message = err instanceof Error ? err.message : '';
        if (uri.startsWith('mongodb+srv://') && message.includes('querySrv ECONNREFUSED')) {
            // Local Windows/ISP resolvers sometimes block SRV queries; fall back to public DNS.
            dns.setServers(['8.8.8.8', '1.1.1.1']);
            return await mongoose.connect(uri, options);
        }
        throw err;
    }
};

export const connectToDatabase = async () => {
    const MONGODB_URI = process.env.MONGODB_URI;
    if (!MONGODB_URI) throw new Error('MONGODB_URI must be set within .env');

    if (cached.conn && cached.conn.connection.readyState === 1) {
        return cached.conn;
    }

    if (cached.conn && cached.conn.connection.readyState !== 1) {
        cached.conn = null;
        cached.promise = null;
    }

    if (!cached.promise) {
        cached.promise = connectWithDnsFallback(MONGODB_URI);
    }

    try {
        cached.conn = await cached.promise;
    } catch (err) {
        cached.promise = null;
        throw err;
    }

    console.log(`Connected to database (${process.env.NODE_ENV}) - db="${cached.conn.connection.name}"`);

    return cached.conn;
};
