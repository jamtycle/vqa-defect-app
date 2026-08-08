import { sign_in } from "@/app/auth/actions";

type Props = { searchParams: Promise<{ error?: string; redirect_to?: string }> };

export default async function LoginPage({ searchParams }: Props) {
    const { error, redirect_to } = await searchParams;

    return (
        <div className="flex min-h-screen items-center justify-center p-6">
            <div className="bg-base-200 border-base-300 w-full max-w-sm rounded-2xl border p-8">
                <h1 className="text-2xl font-semibold">Axiom Visual QA</h1>
                <p className="text-base-content/50 mt-1 mb-6 text-sm">Sign in to continue.</p>

                {error && (
                    <div role="alert" className="alert alert-error rounded-box mb-4">
                        <span>{error}</span>
                    </div>
                )}

                <form action={sign_in} className="flex flex-col gap-3">
                    <input type="hidden" name="redirect_to" defaultValue={redirect_to ?? ""} />
                    <label className="floating-label">
                        <span>Email</span>
                        <input
                            name="email"
                            type="email"
                            required
                            autoComplete="email"
                            placeholder="Email"
                            className="input input-bordered w-full"
                        />
                    </label>
                    <label className="floating-label">
                        <span>Password</span>
                        <input
                            name="password"
                            type="password"
                            required
                            autoComplete="current-password"
                            placeholder="Password"
                            className="input input-bordered w-full"
                        />
                    </label>
                    <button type="submit" className="btn btn-primary mt-2">
                        Sign in
                    </button>
                </form>
            </div>
        </div>
    );
}
