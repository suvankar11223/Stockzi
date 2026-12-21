import Header from "@/components/Header";
import { getAuth } from "@/lib/better-auth/auth";
import { getSessionCookie } from "better-auth/cookies";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

const Layout = async ({ children }: { children: React.ReactNode }) => {
    const reqHeaders = new Headers(await headers());
    if (!getSessionCookie(reqHeaders)) redirect('/sign-in');

    let session = null;
    try {
        const auth = await getAuth();
        session = await auth.api.getSession({ headers: reqHeaders });
    } catch (err) {
        console.error('Failed to retrieve session:', err);
    }

    if (!session?.user) redirect('/sign-in');

    const user = {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
    };

    return (
        <main className="min-h-screen text-gray-400">
            <Header user={user} />

            <div className="container py-10">
                {children}
            </div>
        </main>
    )
}
export default Layout
