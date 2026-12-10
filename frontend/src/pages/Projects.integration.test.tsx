import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { server } from "../test/server";
import Projects from "./Projects";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider } from "../contexts/AuthContext";

const API_URL = "http://localhost:8080/api/projects";

const renderProjects = () => {
    return render(
        <MemoryRouter>
            <AuthProvider>
                <Projects />
            </AuthProvider>
        </MemoryRouter>
    );
};

describe("Projects integration", () => {
    beforeEach(() => {
        vi.spyOn(window, "confirm").mockReturnValue(true);
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("should load and display projects from the API", async () => {
        // Given: la page Projects est affichée
        renderProjects();

        // Then: les projets reçus de l'API sont affichés
        expect(await screen.findByText("Project Alpha")).toBeInTheDocument();
        expect(await screen.findByText("Project Beta")).toBeInTheDocument();

        expect(
            screen.getByRole("heading", { name: "Mes projets" })
        ).toBeInTheDocument();
    });

    it("should display an empty message when the API returns no projects", async () => {
        // Given: l'API renvoie une liste vide
        server.use(
            http.get(API_URL, () =>
                HttpResponse.json({
                    content: [],
                    totalPages: 0,
                    totalElements: 0,
                    number: 0,
                    size: 10,
                    first: true,
                    last: true
                })
            )
        );

        // When: la page est affichée
        renderProjects();

        // Then: le message indiquant l'absence de projets apparaît
        expect(
            await screen.findByText("Aucun projet pour le moment.")
        ).toBeInTheDocument();
    });

    it("should display an error when the API request fails", async () => {
        // Given: l'API renvoie une erreur HTTP 500
        server.use(
            http.get(API_URL, () =>
                new HttpResponse(null, { status: 500 })
            )
        );

        // When: la page est affichée
        renderProjects();

        // Then: un message d'erreur apparaît
        expect(
            await screen.findByText("Impossible de charger les projets.")
        ).toBeInTheDocument();
    });

    it("should filter projects by status", async () => {
        // Given: les projets sont chargés
        const user = userEvent.setup();
        renderProjects();

        expect(await screen.findByText("Project Alpha")).toBeInTheDocument();

        // When: l'utilisateur sélectionne le statut PLANNED
        await user.selectOptions(
            screen.getByRole("combobox", { name: "Filtrer par statut" }),
            "PLANNED"
        );

        // Then: seul le projet correspondant apparaît
        expect(await screen.findByText("Project Beta")).toBeInTheDocument();

        await waitFor(() => {
            expect(screen.queryByText("Project Alpha")).not.toBeInTheDocument();
        });
    });

    it("should filter projects by keyword", async () => {
        // Given: les projets sont chargés
        const user = userEvent.setup();
        renderProjects();

        expect(await screen.findByText("Project Alpha")).toBeInTheDocument();

        // When: l'utilisateur recherche Alpha
        await user.type(
            screen.getByPlaceholderText("Rechercher un projet..."),
            "Alpha"
        );

        // Then: seul le projet correspondant apparaît après le debounce
        expect(await screen.findByText("Project Alpha")).toBeInTheDocument();

        await waitFor(() => {
            expect(screen.queryByText("Project Beta")).not.toBeInTheDocument();
        });
    });

    it("should create a project", async () => {
        // Given: la page est chargée
        const user = userEvent.setup();
        renderProjects();

        expect(await screen.findByText("Project Alpha")).toBeInTheDocument();

        // When: l'utilisateur remplit et soumet le formulaire
        await user.type(screen.getByLabelText("Nom du projet"), "Project Gamma");
        await user.type(screen.getByLabelText("Description"), "Third test project");
        await user.selectOptions(
            screen.getByLabelText("Statut"),
            "PLANNED"
        );

        await user.click(screen.getByRole("button", { name: /créer/i }));

        // Then: le nouveau projet apparaît après le rechargement
        expect(await screen.findByText("Project Gamma")).toBeInTheDocument();
    });

    it("should update a project", async () => {
        // Given: les projets sont chargés
        const user = userEvent.setup();
        renderProjects();

        expect(await screen.findByText("Project Alpha")).toBeInTheDocument();

        // When: l'utilisateur ouvre la modification
        const projectCard = screen.getByText("Project Alpha").closest(".project-card");

        expect(projectCard).not.toBeNull();

        await user.click(
            within(projectCard as HTMLElement).getByRole("button", { name: /modify|modifier/i })
        );

        const nameInput = screen.getByLabelText("Nom du projet");

        await user.clear(nameInput);
        await user.type(nameInput, "Project Alpha Updated");

        await user.click(
            screen.getByRole("button", {
                name: "Enregistrer les modifications"
            })
        );

        // Then: le nom modifié apparaît
        expect(
            await screen.findByText("Project Alpha Updated")
        ).toBeInTheDocument();
    });

    it("should delete a project when the user confirms", async () => {
        // Given: les projets sont chargés
        const user = userEvent.setup();
        renderProjects();

        expect(await screen.findByText("Project Alpha")).toBeInTheDocument();

        const projectCard = screen.getByText("Project Alpha").closest(".project-card");

        expect(projectCard).not.toBeNull();

        // When: l'utilisateur confirme la suppression
        await user.click(
            within(projectCard as HTMLElement).getByRole("button", { name: /delete|supprimer/i })
        );

        // Then: le projet disparaît
        await waitFor(() => {
            expect(screen.queryByText("Project Alpha")).not.toBeInTheDocument();
        });

        expect(window.confirm).toHaveBeenCalledOnce();
    });

    it("should not delete a project when the user cancels", async () => {
        // Given: l'utilisateur refuse la confirmation
        vi.mocked(window.confirm).mockReturnValue(false);

        const user = userEvent.setup();
        renderProjects();

        expect(await screen.findByText("Project Alpha")).toBeInTheDocument();

        const projectCard = screen.getByText("Project Alpha").closest(".project-card");

        expect(projectCard).not.toBeNull();

        // When: l'utilisateur clique sur supprimer
        await user.click(
            within(projectCard as HTMLElement).getByRole("button", { name: /delete|supprimer/i })
        );

        // Then: le projet est toujours affiché
        expect(screen.getByText("Project Alpha")).toBeInTheDocument();
        expect(window.confirm).toHaveBeenCalledOnce();
    });
});