import type { Project, ProjectInput, ProjectStatus, PageResponse } from "../types/Project";

const API_URL = "http://localhost:8080/api/projects";

const checkResponse = (response: Response): void => {
    if (!response.ok) {
        throw new Error(`Erreur HTTP : ${response.status}`);
    }
};

export const getProjects = async (
    page: number = 0,
    size: number = 10,
    keyword?: string,
    status?: ProjectStatus
): Promise<PageResponse<Project>> => {
    const params = new URLSearchParams();

    params.set("page", String(page));
    params.set("size", String(size));

    if (keyword?.trim()) {
        params.set("keyword", keyword.trim());
    }

    if (status) {
        params.set("status", status);
    }

    const response = await fetch(`${API_URL}?${params.toString()}`);

    checkResponse(response);

    return response.json();
};

export const getProjectById = async (id: number): Promise<Project> => {
    const response = await fetch(`${API_URL}/${id}`);

    checkResponse(response);

    return response.json();
};

export const createProject = async (project: ProjectInput): Promise<Project> => {
    const response = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(project)
    });

    checkResponse(response);

    return response.json();
};

export const updateProject = async (id: number, project: ProjectInput): Promise<Project> => {
    const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(project)
    });

    checkResponse(response);

    return response.json();
};

export const deleteProject = async (id: number): Promise<void> => {
    const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
    });

    checkResponse(response);
};