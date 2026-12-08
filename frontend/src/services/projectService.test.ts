import { describe, expect, it } from "vitest";
import { http, HttpResponse } from "msw";
import { server } from "../test/server";
import { getProjects, getProjectById, createProject, updateProject, deleteProject } from "./projectService";

import type { ProjectInput } from "../types/Project";

const API_URL = "http://localhost:8080/api/projects";

const projectInput: ProjectInput = {
    name: "Project Gamma",
    description: "Third test project",
    status: "PLANNED"
};

describe("projectService", () => {

    // GET ALL PROJECTS

    it("should retrieve all projects", async () => {
        const result = await getProjects();

        expect(result.content).toHaveLength(2);
        expect(result.content[0].name).toBe("Project Alpha");
        expect(result.content[1].name).toBe("Project Beta");
        expect(result.totalPages).toBe(1);
    });

    it("should filter projects by keyword and status", async () => {
        const result = await getProjects(
            0,
            10,
            "Alpha",
            "IN_PROGRESS"
        );

        expect(result.content).toHaveLength(1);
        expect(result.content[0].name).toBe("Project Alpha");
        expect(result.content[0].status).toBe("IN_PROGRESS");
    });

    it("should send pagination and filter parameters", async () => {
        let receivedParams: URLSearchParams | undefined;

        server.use(
            http.get(API_URL, ({ request }) => {
                receivedParams = new URL(request.url).searchParams;

                return HttpResponse.json({
                    content: [],
                    totalPages: 0,
                    totalElements: 0,
                    number: 1,
                    size: 5,
                    first: false,
                    last: true
                });
            })
        );

        await getProjects(1, 5, "Alpha", "IN_PROGRESS");

        expect(receivedParams?.get("page")).toBe("1");
        expect(receivedParams?.get("size")).toBe("5");
        expect(receivedParams?.get("keyword")).toBe("Alpha");
        expect(receivedParams?.get("status")).toBe("IN_PROGRESS");
    });

    it("should throw an error when retrieving projects fails", async () => {
        server.use(
            http.get(API_URL, () => {
                return new HttpResponse(null, { status: 500 });
            })
        );

        await expect(getProjects()).rejects.toThrow("Erreur HTTP : 500");
    });


    // GET PROJECT BY ID

    it("should retrieve a project by ID", async () => {
        const result = await getProjectById(1);

        expect(result.id).toBe(1);
        expect(result.name).toBe("Project Alpha");
    });

    it("should throw an error when the project does not exist", async () => {
        await expect(getProjectById(999))
            .rejects.toThrow("Erreur HTTP : 404");
    });


    // CREATE PROJECT

    it("should create a project", async () => {
        const result = await createProject(projectInput);

        expect(result.id).toBe(3);
        expect(result.name).toBe("Project Gamma");
        expect(result.description).toBe("Third test project");
        expect(result.status).toBe("PLANNED");
    });

    it("should throw an error when project creation fails", async () => {
        server.use(
            http.post(API_URL, () => {
                return new HttpResponse(null, { status: 500 });
            })
        );

        await expect(createProject(projectInput))
            .rejects.toThrow("Erreur HTTP : 500");
    });


    // UPDATE PROJECT

    it("should update a project", async () => {
        const updatedProject: ProjectInput = {
            name: "Project Alpha Updated",
            description: "Updated description",
            status: "COMPLETED"
        };

        const result = await updateProject(1, updatedProject);

        expect(result.id).toBe(1);
        expect(result.name).toBe("Project Alpha Updated");
        expect(result.description).toBe("Updated description");
        expect(result.status).toBe("COMPLETED");
    });

    it("should throw an error when updating a nonexistent project", async () => {
        await expect(updateProject(999, projectInput))
            .rejects.toThrow("Erreur HTTP : 404");
    });


    // DELETE PROJECT

    it("should delete a project", async () => {
        await expect(deleteProject(1)).resolves.toBeUndefined();
    });

    it("should throw an error when project deletion fails", async () => {
        server.use(
            http.delete(`${API_URL}/:id`, () => {
                return new HttpResponse(null, { status: 500 });
            })
        );

        await expect(deleteProject(1))
            .rejects.toThrow("Erreur HTTP : 500");
    });
});