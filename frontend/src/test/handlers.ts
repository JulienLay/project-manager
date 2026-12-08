import { http, HttpResponse } from "msw";
import type { ProjectInput } from "../types/Project";

const API_URL = "http://localhost:8080/api/projects";

const mockProjects = [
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

export const handlers = [

    // GET /api/projects : récupération avec pagination et filtres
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
        const content = filteredProjects.slice(
            page * size,
            (page + 1) * size
        );

        return HttpResponse.json({
            content,
            totalPages,
            totalElements,
            number: page,
            size,
            first: page === 0,
            last: totalPages === 0 || page >= totalPages - 1
        });
    }),

    // GET /api/projects/:id
    http.get(`${API_URL}/:id`, ({ params }) => {
        const id = Number(params.id);

        const project = mockProjects.find(project => project.id === id);

        if (!project) {
            return HttpResponse.json(
                { message: "Project not found" },
                { status: 404 }
            );
        }

        return HttpResponse.json(project);
    }),

    // POST /api/projects
    http.post(API_URL, async ({ request }) => {
        const body = await request.json() as ProjectInput;

        return HttpResponse.json({
            id: 3,
            ...body,
            createdAt: "2026-01-17T10:00:00"
        }, { status: 201 });
    }),

    // PUT /api/projects/:id
    http.put(`${API_URL}/:id`, async ({ params, request }) => {
        const id = Number(params.id);
        const body = await request.json() as ProjectInput;

        const project = mockProjects.find(project => project.id === id);

        if (!project) {
            return HttpResponse.json(
                { message: "Project not found" },
                { status: 404 }
            );
        }

        return HttpResponse.json({
            ...project,
            ...body
        });
    }),

    // DELETE /api/projects/:id
    http.delete(`${API_URL}/:id`, ({ params }) => {
        const id = Number(params.id);

        const project = mockProjects.find(project => project.id === id);

        if (!project) {
            return HttpResponse.json(
                { message: "Project not found" },
                { status: 404 }
            );
        }

        return new HttpResponse(null, { status: 204 });
    })
];