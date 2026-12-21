import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/database/mongoose";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const checkDb = searchParams.get("db") === "1";

    const payload: {
        status: "ok" | "degraded";
        timestamp: string;
        uptimeSeconds: number;
        env: {
            mongodbConfigured: boolean;
            betterAuthSecretConfigured: boolean;
            finnhubConfigured: boolean;
        };
        database?: "connected" | "disconnected" | "error";
    } = {
        status: "ok",
        timestamp: new Date().toISOString(),
        uptimeSeconds: Math.floor(process.uptime()),
        env: {
            mongodbConfigured: Boolean(process.env.MONGODB_URI),
            betterAuthSecretConfigured: Boolean(process.env.BETTER_AUTH_SECRET),
            finnhubConfigured: Boolean(process.env.FINNHUB_API_KEY || process.env.NEXT_PUBLIC_FINNHUB_API_KEY),
        },
    };

    if (checkDb) {
        try {
            await connectToDatabase();
            payload.database = mongoose.connection.readyState === 1 ? "connected" : "disconnected";
        } catch (err) {
            console.error("Healthcheck DB connection failed:", err);
            payload.status = "degraded";
            payload.database = "error";
            return NextResponse.json(payload, { status: 503 });
        }
    }

    return NextResponse.json(payload, { status: 200 });
}
