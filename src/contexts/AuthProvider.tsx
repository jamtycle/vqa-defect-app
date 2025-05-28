import { createContext, useEffect, useState, type PropsWithChildren } from "react";

interface UserEntity {
    username: string;
    role: string;
}

interface AuthEntity {
    user: UserEntity | null;
    login: (_username: string) => void;
    logout: () => void;
}

const AuthContext = createContext<AuthEntity>({
    user: null,
    login: () => {},
    logout: () => {},
});

function AuthProvider(props: PropsWithChildren) {
    const [user, setUser] = useState<UserEntity | null>(null);

    useEffect(() => {
        const user_info = localStorage.getItem("user");
        if (!user_info) return;
        setUser(JSON.parse(user_info) as UserEntity);
    }, []);

    const login = (_username: string) => {
        let role = _username.toLowerCase();
        if (role.includes("admin")) role = "admin";
        else if (role.includes("super")) role = "supervisor";
        else role = "operator";

        const userData = { username: _username, role };
        localStorage.setItem("user", JSON.stringify(userData));
        setUser(userData);
    };

    const logout = () => {
        localStorage.removeItem("user");
        setUser(null);
    };

    return <AuthContext.Provider value={{ user, login, logout }}>{props.children}</AuthContext.Provider>;
}

export { AuthContext, AuthProvider, type UserEntity, type AuthEntity };
