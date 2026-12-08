
import { http, HttpResponse } from "msw";
import type { ProjectInput } from "../types/Project";

const API_URL = "http://localhost:8080/api/projects";

const initialProjects = [
    {
        id: 1,
        name: "Project Alpha",
        description: "First test project",
        status: "IN_PROGRESS",
        createdAt: "2026-01-15T10:00:00"
    },
    {
        id: 2,
        name: "Project Beta",
        description: "Second test project",
        status: "PLANNED",
        createdAt: "2026-01-16T10:00:00"
    }
];

let mockProjects = [...initialProjects];
let nextId = 3;

export const resetMockProjects = () => {
    mockProjects = [...initialProjects];
    nextId = 3;
};

export const handlers = [
    http.get(API_URL, ({ request }) => {
        const url = new URL(request.url);
        const page = Number(url.searchParams.get("page") ?? 0);
        const size = Number(url.searchParams.get("size") ?? 10);
        const keyword = url.searchParams.get("keyword")?.toLowerCase();
        const status = url.searchParams.get("status");

        let filteredProjects = [...mockProjects];

        if (keyword) {
            filteredProjects = filteredProjects.filter(project =>
                project.name.toLowerCase().includes(keyword) ||
                project.description.toLowerCase().includes(keyword)
            );
        }

        if (status) {
            filteredProjects = filteredProjects.filter(
                project => project.status === status
            );
        }

        const totalElements = filteredProjects.length;
        const totalPages = Math.ceil(totalElements / size);

        return HttpResponse.json({
            content: filteredProjects.slice(page * size, (page + 1) * size),
            totalPages,
            totalElements,
            number: page,
            size,
            first: page === 0,
            last: totalPages === 0 || page >= totalPages - 1
        });
    }),

    http.get(`${API_URL}/:id`, ({ params }) => {
        const project = mockProjects.find(
            project => project.id === Number(params.id)
        );

        if (!project) {
            return HttpResponse.json(
                { message: "Project not found" },
                { status: 404 }
            );
        }

        return HttpResponse.json(project);
    }),

    http.post(API_URL, async ({ request }) => {
        const body = await request.json() as ProjectInput;

        const newProject = {
            id: nextId++,
            ...body,
            createdAt: new Date().toISOString()
        };

        mockProjects.push(newProject);

        return HttpResponse.json(newProject, { status: 201 });
    }),

    http.put(`${API_URL}/:id`, async ({ params, request }) => {
        const id = Number(params.id);
        const index = mockProjects.findIndex(project => project.id === id);

        if (index === -1) {
            return HttpResponse.json(
                { message: "Project not found" },
                { status: 404 }
            );
        }

        const body = await request.json() as ProjectInput;

        mockProjects[index] = {
            ...mockProjects[index],
            ...body
        };

        return HttpResponse.json(mockProjects[index]);
    }),

    http.delete(`${API_URL}/:id`, ({ params }) => {
        const id = Number(params.id);
        const index = mockProjects.findIndex(project => project.id === id);

        if (index === -1) {
            return HttpResponse.json(
                { message: "Project not found" },
                { status: 404 }
            );
        }

        mockProjects = mockProjects.filter(project => project.id !== id);

        return new HttpResponse(null, { status: 204 });
    })
];