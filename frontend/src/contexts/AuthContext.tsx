import { createContext, useContext, useState, type ReactNode } from "react";
import {
    login as loginService,
    logout as logoutService,
    getToken
} from "../services/authService";
import type { LoginCredentials } from "../services/authService";

interface AuthContextType {
    isAuthenticated: boolean;
    signIn: (credentials: LoginCredentials) => Promise<void>;
    signOut: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
    const [token, setToken] = useState<string | null>(getToken());

    const signIn = async (credentials: LoginCredentials): Promise<void> => {
        const newToken = await loginService(credentials);
        setToken(newToken);
    };

    const signOut = (): void => {
        logoutService();
        setToken(null);
    };

    return (
        <AuthContext.Provider
            value={{
                isAuthenticated: token !== null,
                signIn,
                signOut
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }

    return context;
};