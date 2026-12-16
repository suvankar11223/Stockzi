'use server';

import { getAuth } from "@/lib/better-auth/auth";
import { inngest } from "@/lib/inngest/client";
import { headers } from "next/headers";

export const signUpWithEmail = async ({ email, password, fullName, country, investmentGoals, riskTolerance, preferredIndustry }: SignUpFormData) => {
    try {
        const auth = await getAuth();
        const response = await auth.api.signUpEmail({ body: { email, password, name: fullName } });

        if (response) {
            try {
                await inngest.send({
                    name: 'app/user.created',
                    data: { email, name: fullName, country, investmentGoals, riskTolerance, preferredIndustry }
                });
            } catch (inngestError) {
                console.error('Failed to queue welcome email event:', inngestError);
            }
        }

        return { success: true, data: response };
    } catch (e) {
        console.error('Sign up failed:', e);
        const message = e instanceof Error ? e.message : 'Sign up failed';
        return { success: false, error: message };
    }
};

export const signInWithEmail = async ({ email, password }: SignInFormData) => {
    try {
        const auth = await getAuth();
        const response = await auth.api.signInEmail({ body: { email, password } });

        return { success: true, data: response };
    } catch (e) {
        console.error('Sign in failed:', e);
        const message = e instanceof Error ? e.message : 'Sign in failed';
        return { success: false, error: message };
    }
};

export const signOut = async () => {
    try {
        const auth = await getAuth();
        await auth.api.signOut({ headers: await headers() });
        return { success: true };
    } catch (e) {
        console.error('Sign out failed:', e);
        return { success: false, error: 'Sign out failed' };
    }
};
