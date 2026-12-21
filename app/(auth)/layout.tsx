import Link from "next/link";
import Logo from "@/components/Logo";
import { getAuth } from "@/lib/better-auth/auth";
import { getSessionCookie } from "better-auth/cookies";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

const HIGHLIGHTS = [
    { title: "Live charts", text: "Candlestick, technical and company views for each symbol." },
    { title: "Your watchlist", text: "Saved to your account and restored when you sign in." },
    { title: "Daily news summary", text: "An AI-written email about the stocks you follow." },
];

const Layout = async ({ children }: { children: React.ReactNode }) => {
    const reqHeaders = new Headers(await headers());
    let session = null;

    if (getSessionCookie(reqHeaders)) {
        try {
            const auth = await getAuth();
            session = await auth.api.getSession({ headers: reqHeaders });
        } catch (err) {
            console.error('Auth layout session check failed:', err);
        }
    }

    if (session?.user) redirect('/');

    return (
        <main className="auth-layout">
            <section className="auth-left-section scrollbar-hide-default">
                <Link href="/" className="auth-logo">
                    <Logo />
                </Link>

                <div className="pb-6 lg:pb-8 flex-1">{children}</div>
            </section>

            <section className="auth-right-section">
                <div className="z-10 relative lg:mt-4">
                    <h2 className="text-2xl lg:text-3xl font-semibold text-gray-100">
                        Follow the stocks you care about.
                    </h2>
                    <ul className="mt-8 space-y-6">
                        {HIGHLIGHTS.map(({ title, text }) => (
                            <li key={title}>
                                <p className="font-medium text-gray-100">{title}</p>
                                <p className="mt-1 text-gray-500">{text}</p>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>
        </main>
    )
}
export default Layout
