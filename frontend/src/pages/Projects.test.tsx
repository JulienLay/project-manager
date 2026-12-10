import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Projects from "./Projects";
import { getProjects, createProject, updateProject, deleteProject } from "../services/projectService";
import type { Project } from "../types/Project";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider } from "../contexts/AuthContext";

// Mock du service API
vi.mock("../services/projectService", () => ({
    getProjects: vi.fn(),
    createProject: vi.fn(),
    updateProject: vi.fn(),
    deleteProject: vi.fn()
}));

// Données de test
const mockProjects: Project[] = [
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

const renderProjects = () => {
    return render(
        <MemoryRouter>
            <AuthProvider>
                <Projects />
            </AuthProvider>
        </MemoryRouter>
    );
};

describe("Projects", () => {

    beforeEach(() => {
        vi.restoreAllMocks();
        vi.clearAllMocks();

        vi.mocked(getProjects).mockResolvedValue({
            content: mockProjects,
            totalPages: 1,
            totalElements: 2,
            number: 0,
            size: 10,
            first: true,
            last: true
        });
    });

    it("should display loading message initially", () => {
        vi.mocked(getProjects).mockReturnValue(new Promise(() => {}));

        renderProjects();

        expect(
            screen.getByText("Chargement des projets...")
        ).toBeInTheDocument();
    });

    it("should display projects after loading", async () => {
        renderProjects();

        expect(await screen.findByText("Project Alpha")).toBeInTheDocument();
        expect(screen.getByText("Project Beta")).toBeInTheDocument();

        expect(getProjects).toHaveBeenCalledOnce();
        expect(getProjects).toHaveBeenCalledWith(0, 10, "", undefined);
    });

    it("should display empty message when there are no projects", async () => {
        vi.mocked(getProjects).mockResolvedValue({
            content: [],
            totalPages: 0,
            totalElements: 0,
            number: 0,
            size: 10,
            first: true,
            last: true
        });

        renderProjects();

        expect(
            await screen.findByText("Aucun projet pour le moment.")
        ).toBeInTheDocument();
    });

    it("should display error message when API loading fails", async () => {
        vi.mocked(getProjects).mockRejectedValue(new Error("API error"));

        renderProjects();

        expect(
            await screen.findByText("Impossible de charger les projets.")
        ).toBeInTheDocument();
    });

    it("should filter projects by keyword", async () => {
        const user = userEvent.setup();

        renderProjects();

        await screen.findByText("Project Alpha");

        await user.type(
            screen.getByPlaceholderText("Rechercher un projet..."),
            "Alpha"
        );

        expect(await screen.findByText("Project Alpha")).toBeInTheDocument();

        await waitFor(() => {
            expect(getProjects).toHaveBeenLastCalledWith(
                0,
                10,
                "Alpha",
                undefined
            );
        });
    });

    it("should filter projects by status", async () => {
        const user = userEvent.setup();

        renderProjects();

        await screen.findByText("Project Alpha");

        await user.selectOptions(
            screen.getByRole("combobox", { name: "Filtrer par statut" }),
            "IN_PROGRESS"
        );

        await waitFor(() => {
            expect(getProjects).toHaveBeenLastCalledWith(
                0,
                10,
                "",
                "IN_PROGRESS"
            );
        });
    });

    it("should create a project", async () => {
        const user = userEvent.setup();

        vi.mocked(createProject).mockResolvedValue({
            id: 3,
            name: "Project Gamma",
            description: "Third test project",
            status: "PLANNED",
            createdAt: "2026-01-17T10:00:00"
        });

        renderProjects();

        await screen.findByText("Project Alpha");

        await user.type(
            screen.getByLabelText("Nom du projet"),
            "Project Gamma"
        );

        await user.type(
            screen.getByLabelText("Description"),
            "Third test project"
        );

        await user.click(
            screen.getByRole("button", { name: "Créer le projet" })
        );

        await waitFor(() => {
            expect(createProject).toHaveBeenCalledWith({
                name: "Project Gamma",
                description: "Third test project",
                status: "PLANNED"
            });
        });

        expect(getProjects).toHaveBeenCalledTimes(2);
    });

    it("should update a project", async () => {
        const user = userEvent.setup();

        vi.mocked(updateProject).mockResolvedValue({
            ...mockProjects[0],
            name: "Project Alpha Updated"
        });

        renderProjects();

        await screen.findByText("Project Alpha");

        // Ouvrir le formulaire de modification
        const projectCard = screen.getByText("Project Alpha").closest("article");

        await user.click(
            within(projectCard!).getByRole("button", { name: "Modifier" })
        );

        // Modifier le nom
        const nameInput = screen.getByLabelText("Nom du projet");

        await user.clear(nameInput);
        await user.type(nameInput, "Project Alpha Updated");

        // Enregistrer
        await user.click(
            screen.getByRole("button", { name: "Enregistrer les modifications" })
        );

        await waitFor(() => {
            expect(updateProject).toHaveBeenCalledWith(1, {
                name: "Project Alpha Updated",
                description: "First test project",
                status: "IN_PROGRESS"
            });
        });

        expect(getProjects).toHaveBeenCalledTimes(2);
    });

    it("should delete a project when user confirms", async () => {
        const user = userEvent.setup();

        vi.spyOn(window, "confirm").mockReturnValue(true);
        vi.mocked(deleteProject).mockResolvedValue(undefined);

        renderProjects();

        await screen.findByText("Project Alpha");

        const projectCard = screen.getByText("Project Alpha").closest("article");

        await user.click(
            within(projectCard!).getByRole("button", { name: "Supprimer" })
        );

        expect(window.confirm).toHaveBeenCalledWith(
            "Voulez-vous vraiment supprimer ce projet ?"
        );

        await waitFor(() => {
            expect(deleteProject).toHaveBeenCalledWith(1);
        });

        expect(getProjects).toHaveBeenCalledTimes(2);
    });

    it("should not delete a project when user cancels", async () => {
        const user = userEvent.setup();

        vi.spyOn(window, "confirm").mockReturnValue(false);

        renderProjects();

        await screen.findByText("Project Alpha");

        const projectCard = screen.getByText("Project Alpha").closest("article");

        await user.click(
            within(projectCard!).getByRole("button", { name: "Supprimer" })
        );

        expect(window.confirm).toHaveBeenCalledOnce();
        expect(deleteProject).not.toHaveBeenCalled();
        expect(getProjects).toHaveBeenCalledOnce();
    });

    it("should display error when project creation fails", async () => {
        const user = userEvent.setup();

        vi.mocked(createProject).mockRejectedValue(new Error("API error"));

        renderProjects();

        await screen.findByText("Project Alpha");

        await user.type(
            screen.getByLabelText("Nom du projet"),
            "Project Gamma"
        );

        await user.click(
            screen.getByRole("button", { name: "Créer le projet" })
        );

        expect(
            await screen.findByText("Impossible de créer le projet.")
        ).toBeInTheDocument();
    });

    it("should display error when project update fails", async () => {
        const user = userEvent.setup();

        vi.mocked(updateProject).mockRejectedValue(new Error("API error"));

        renderProjects();

        await screen.findByText("Project Alpha");

        const projectCard = screen.getByText("Project Alpha").closest("article");

        await user.click(
            within(projectCard!).getByRole("button", { name: "Modifier" })
        );

        await user.clear(screen.getByLabelText("Nom du projet"));
        await user.type(
            screen.getByLabelText("Nom du projet"),
            "Project Alpha Updated"
        );

        await user.click(
            screen.getByRole("button", { name: "Enregistrer les modifications" })
        );

        expect(
            await screen.findByText("Impossible de modifier le projet.")
        ).toBeInTheDocument();
    });

    it("should display error when project deletion fails", async () => {
        const user = userEvent.setup();

        vi.spyOn(window, "confirm").mockReturnValue(true);
        vi.mocked(deleteProject).mockRejectedValue(new Error("API error"));

        renderProjects();

        await screen.findByText("Project Alpha");

        const projectCard = screen.getByText("Project Alpha").closest("article");

        await user.click(
            within(projectCard!).getByRole("button", { name: "Supprimer" })
        );

        expect(
            await screen.findByText("Impossible de supprimer le projet.")
        ).toBeInTheDocument();
    });

    it("should navigate to next page", async () => {
        const user = userEvent.setup();

        vi.mocked(getProjects)
            .mockResolvedValueOnce({
                content: mockProjects,
                totalPages: 2,
                totalElements: 12,
                number: 0,
                size: 10,
                first: true,
                last: false
            })
            .mockResolvedValueOnce({
                content: [mockProjects[0]],
                totalPages: 2,
                totalElements: 12,
                number: 1,
                size: 10,
                first: false,
                last: true
            });

        renderProjects();

        await screen.findByText("Project Alpha");

        await user.click(screen.getByRole("button", { name: "Suivant" }));

        await waitFor(() => {
            expect(getProjects).toHaveBeenLastCalledWith(1, 10, "", undefined);
        });

        expect(await screen.findByText("Page 2 / 2")).toBeInTheDocument();
    });

    it("should navigate to previous page", async () => {
        const user = userEvent.setup();

        vi.mocked(getProjects)
            .mockResolvedValueOnce({
                content: mockProjects,
                totalPages: 2,
                totalElements: 12,
                number: 0,
                size: 10,
                first: true,
                last: false
            })
            .mockResolvedValueOnce({
                content: [mockProjects[0]],
                totalPages: 2,
                totalElements: 12,
                number: 1,
                size: 10,
                first: false,
                last: true
            })
            .mockResolvedValueOnce({
                content: mockProjects,
                totalPages: 2,
                totalElements: 12,
                number: 0,
                size: 10,
                first: true,
                last: false
            });

        renderProjects();

        await screen.findByText("Project Alpha");

        await user.click(screen.getByRole("button", { name: "Suivant" }));
        await screen.findByText("Page 2 / 2");

        await user.click(screen.getByRole("button", { name: "Précédent" }));

        await waitFor(() => {
            expect(getProjects).toHaveBeenLastCalledWith(0, 10, "", undefined);
        });

        expect(await screen.findByText("Page 1 / 2")).toBeInTheDocument();
    });

    it("should disable pagination buttons at boundaries", async () => {
        renderProjects();

        await screen.findByText("Project Alpha");

        expect(screen.getByRole("button", { name: "Précédent" })).toBeDisabled();
        expect(screen.getByRole("button", { name: "Suivant" })).toBeDisabled();
    });
});
