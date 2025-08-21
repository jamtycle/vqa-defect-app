import React, { createContext, useContext, useState, ReactNode } from "react";

export type Role = "admin" | "supervisor" | "operator";
interface User {
    username: string;
    role: Role;
}

interface AuthContextValue {
    user: User | null;
    login: (username: string, password?: string) => void;
    logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
    children,
}) => {
    const [user, setUser] = useState<User | null>(null);

    const login = (username: string, password?: string) => {
        console.log("Login attempt:", username);
        const lowered = username.toLowerCase();
        let role: Role = lowered.includes("admin")
            ? "admin"
            : lowered.includes("super")
            ? "supervisor"
            : "operator";

        setUser({ username, role });
        console.log("User logged in:", { username, role });
    };

    const logout = () => {
        console.log("Logging out");
        setUser(null);
    };

    console.log("Current auth state:", { user });

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = (): AuthContextValue => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};
