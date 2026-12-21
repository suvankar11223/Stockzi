import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { connectToDatabase } from "@/database/mongoose";
import { nextCookies } from "better-auth/next-js";
import { Db } from "mongodb";

let authInstance: ReturnType<typeof betterAuth> | null = null;
let authPromise: Promise<ReturnType<typeof betterAuth>> | null = null;

export const getAuth = async () => {
    if (authInstance) return authInstance;

    if (!authPromise) {
        authPromise = (async () => {
            const mongooseConn = await connectToDatabase();
            const db = mongooseConn.connection.db;

            if (!db) throw new Error('MongoDB connection not found');

            const secret = process.env.BETTER_AUTH_SECRET;
            if (!secret && process.env.NODE_ENV === 'production') {
                console.error('WARNING: BETTER_AUTH_SECRET is not set in production. Set a strong random secret in environment variables.');
            }

            const baseURL =
                process.env.BETTER_AUTH_URL ||
                process.env.NEXT_PUBLIC_BASE_URL ||
                (process.env.VERCEL_PROJECT_PRODUCTION_URL
                    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
                    : process.env.VERCEL_URL
                        ? `https://${process.env.VERCEL_URL}`
                        : 'http://localhost:3000');

            const trustedOrigins = Array.from(
                new Set(
                    [
                        process.env.BETTER_AUTH_URL,
                        process.env.NEXT_PUBLIC_BASE_URL,
                        process.env.VERCEL_PROJECT_PRODUCTION_URL
                            ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
                            : undefined,
                        process.env.VERCEL_URL
                            ? `https://${process.env.VERCEL_URL}`
                            : undefined,
                        'http://localhost:3000',
                    ].filter((origin): origin is string => Boolean(origin))
                )
            );

            const instance = betterAuth({
                database: mongodbAdapter(db as unknown as Db),
                secret: secret || 'dev-fallback-secret-change-in-production',
                baseURL,
                trustedOrigins,
                emailAndPassword: {
                    enabled: true,
                    disableSignUp: false,
                    requireEmailVerification: false,
                    minPasswordLength: 8,
                    maxPasswordLength: 128,
                    autoSignIn: true,
                },
                plugins: [nextCookies()],
            });

            authInstance = instance;
            return instance;
        })().catch((err) => {
            authPromise = null;
            throw err;
        });
    }

    return authPromise;
};
