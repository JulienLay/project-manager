const API_URL = "http://localhost:8080/api/auth";

// Données nécessaires pour se connecter
export interface LoginCredentials {
    email: string;
    password: string;
}

// Envoie les identifiants au backend et récupère le JWT
export const login = async (credentials: LoginCredentials): Promise<string> => {
    const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(credentials)
    });

    if (!response.ok) {
        throw new Error(`Erreur HTTP : ${response.status}`);
    }

    const token = await response.text();

    localStorage.setItem("token", token);

    return token;
};

// Récupère le JWT stocké dans le navigateur
export const getToken = (): string | null => {
    return localStorage.getItem("token");
};

// Supprime le JWT lors de la déconnexion
export const logout = (): void => {
    localStorage.removeItem("token");
};