import { getToken } from "./authService";

const API_BASE_URL = "http://localhost:8080";

export const apiFetch = async (
    endpoint: string,
    options: RequestInit = {}
): Promise<Response> => {
    const token = getToken();

    const headers = new Headers(options.headers);

    // Ajoute le format JSON par défaut si aucun Content-Type n'est défini
    if (!headers.has("Content-Type") && options.body) {
        headers.set("Content-Type", "application/json");
    }

    // Ajoute le JWT si l'utilisateur est connecté
    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    return fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers
    });
};