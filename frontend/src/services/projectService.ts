
import type { Project, ProjectInput, ProjectStatus, PageResponse } from "../types/Project";
import { apiFetch } from "./api";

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

    const response = await apiFetch(`/api/projects?${params.toString()}`);

    checkResponse(response);

    return response.json();
};

export const getProjectById = async (id: number): Promise<Project> => {
    const response = await apiFetch(`/api/projects/${id}`);

    checkResponse(response);

    return response.json();
};

export const createProject = async (project: ProjectInput): Promise<Project> => {
    const response = await apiFetch("/api/projects", {
        method: "POST",
        body: JSON.stringify(project)
    });

    checkResponse(response);

    return response.json();
};

export const updateProject = async (id: number, project: ProjectInput): Promise<Project> => {
    const response = await apiFetch(`/api/projects/${id}`, {
        method: "PUT",
        body: JSON.stringify(project)
    });

    checkResponse(response);

    return response.json();
};

export const deleteProject = async (id: number): Promise<void> => {
    const response = await apiFetch(`/api/projects/${id}`, {
        method: "DELETE"
    });

    checkResponse(response);
};
