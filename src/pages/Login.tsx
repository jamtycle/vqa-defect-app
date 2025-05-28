import { useContext, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { AuthContext } from "../contexts/AuthProvider";

export default function Login() {
    const navigate = useNavigate();
    const { login } = useContext(AuthContext);

    function handleLogin(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();
        const info = new FormData(event.currentTarget);
        console.log(Object.fromEntries(info));
        const username = info.get("username")?.toString();
        if (!username) {
            alert("Please enter a username");
            return;
        }

        login(username);
        navigate("/dashboard");
    }

    return (
        <div className="flex h-screen w-screen min-w-3xl">
            <form
                onSubmit={handleLogin}
                className="bg-base-100 border-base-300 rounded-box m-auto flex w-96 flex-col gap-7 border p-8 py-12 select-none"
            >
                <div className="flex flex-col gap-1">
                    <h5 className="text-center text-3xl font-bold">Welcome</h5>
                    <h3 className="text-center text-2xl font-bold">Please sign in to continue</h3>
                </div>

                <div className="flex flex-col gap-3">
                    <fieldset className="fieldset">
                        <input
                            key="username"
                            name="username"
                            type="text"
                            className="input input-primary w-full"
                            placeholder="Username"
                            autoComplete="username"
                            // required
                        />
                    </fieldset>
                    <fieldset className="fieldset">
                        <input
                            key="password"
                            name="password"
                            type="password"
                            className="input input-primary w-full"
                            placeholder="Password"
                            autoComplete="off"
                            // required
                        />
                    </fieldset>
                </div>

                <fieldset className="fieldset w-full">
                    <label className="label flex gap-3">
                        <input key="remember_me" name="remember_me" type="checkbox" className="checkbox checkbox-lg" defaultChecked />
                        <span className="text-base text-white">Remember me</span>
                    </label>
                </fieldset>

                <button className="btn btn-primary btn-block" type="submit">
                    Log in
                </button>
            </form>
        </div>
    );
}
