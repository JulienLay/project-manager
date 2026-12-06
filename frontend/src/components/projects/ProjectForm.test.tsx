import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import ProjectForm from "./ProjectForm";
import userEvent from "@testing-library/user-event";
import type { Project } from "../../types/Project";

describe("ProjectForm", () => {
    
    it("should display the creation form correctly", () => {
        render(
            <ProjectForm
                project={null}
                onSubmit={vi.fn()}
                onCancel={vi.fn()}
            />
        );

        expect(screen.getByRole("heading", { name: "Nouveau projet" })).toBeInTheDocument();
        expect(screen.getByLabelText("Nom du projet")).toHaveValue("");
        expect(screen.getByLabelText("Description")).toHaveValue("");
        expect(screen.getByLabelText("Statut")).toHaveValue("PLANNED");
        expect(screen.getByRole("button", { name: "Créer le projet" })).toBeInTheDocument();
    });

    
    it("should allow entering project information", async () => {

        const user = userEvent.setup();

        render(
            <ProjectForm
                project={null}
                onSubmit={vi.fn()}
                onCancel={vi.fn()}
            />
        );

        await user.type(
            screen.getByLabelText("Nom du projet"),
            "Project Beta"
        );

        await user.type(
            screen.getByLabelText("Description"),
            "A new project"
        );

        await user.selectOptions(
            screen.getByLabelText("Statut"),
            "IN_PROGRESS"
        );

        expect(screen.getByLabelText("Nom du projet")).toHaveValue("Project Beta");
        expect(screen.getByLabelText("Description")).toHaveValue("A new project");
        expect(screen.getByLabelText("Statut")).toHaveValue("IN_PROGRESS");
    });

    it("should submit the form when the submit button is clicked", async () => {
        const mockOnSubmit = vi.fn().mockResolvedValue(undefined);

        const user = userEvent.setup();

        render(
            <ProjectForm
                project={null}
                onSubmit={mockOnSubmit}
                onCancel={vi.fn()}
            />
        );

        await user.type(
            screen.getByLabelText("Nom du projet"),
            "Project Beta"
        );

        await user.type(
            screen.getByLabelText("Description"),
            "A new project"
        );

        await user.selectOptions(
            screen.getByLabelText("Statut"),
            "IN_PROGRESS"
        );

        await user.click(screen.getByRole("button", { name: "Créer le projet" }));

        expect(mockOnSubmit).toHaveBeenCalledOnce();
        expect(mockOnSubmit).toHaveBeenCalledWith({
            name: "Project Beta",
            description: "A new project",
            status: "IN_PROGRESS",
        });
    });

    it("should check if the name has at least 3 characters", async () => {
        const mockOnSubmit = vi.fn().mockResolvedValue(undefined);

        const user = userEvent.setup();
        
        render(
            <ProjectForm
                project={null}
                onSubmit={mockOnSubmit}
                onCancel={vi.fn()}
            />
        );

        await user.type(
            screen.getByLabelText("Nom du projet"),
            "Pr"
        );

        await user.click(screen.getByRole("button", { name: "Créer le projet" }));

        expect(mockOnSubmit).not.toHaveBeenCalled();
        expect(screen.getByText("Le nom doit contenir au moins 3 caractères.")).toBeInTheDocument();
    });

    it("should empty the form after successful creation", async () => {
        const user = userEvent.setup();
        const mockOnSubmit = vi.fn().mockResolvedValue(undefined);

        render(
            <ProjectForm
                project={null}
                onSubmit={mockOnSubmit}
                onCancel={vi.fn()}
            />
        )

         await user.type(
            screen.getByLabelText("Nom du projet"),
            "Project Beta"
        );

        await user.type(
            screen.getByLabelText("Description"),
            "A new project"
        );

        await user.selectOptions(
            screen.getByLabelText("Statut"),
            "IN_PROGRESS"
        );

        await user.click(screen.getByRole("button", { name: "Créer le projet" }));

        await waitFor(() => {
            expect(screen.getByLabelText("Nom du projet")).toHaveValue("");
            expect(screen.getByLabelText("Description")).toHaveValue("");
            expect(screen.getByLabelText("Statut")).toHaveValue("PLANNED");
        });
    });

    it("should prefill fields in modification form", () => {
        const mockProject: Project = {
            id: 1,
            name: "Project Alpha",
            description: "A test project",
            status: "IN_PROGRESS",
            createdAt: "2026-01-15T10:00:00"
        };

        const mockOnSubmit = vi.fn().mockResolvedValue(undefined);

        render(
            <ProjectForm
                project={mockProject}
                onSubmit={mockOnSubmit}
                onCancel={vi.fn()}
            />
        );

        expect(screen.getByRole("heading", { name: "Modifier le projet" })).toBeInTheDocument();
        expect(screen.getByLabelText("Nom du projet")).toHaveValue("Project Alpha");
        expect(screen.getByLabelText("Description")).toHaveValue("A test project");
        expect(screen.getByLabelText("Statut")).toHaveValue("IN_PROGRESS");
        expect(screen.getByRole("button", { name: "Enregistrer les modifications" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Annuler" })).toBeInTheDocument();
    })

    it("should call onCancel when clicking Cancel", async () => {
        const mockProject: Project = {
            id: 1,
            name: "Project Alpha",
            description: "A test project",
            status: "IN_PROGRESS",
            createdAt: "2026-01-15T10:00:00"
        };
        const handleCancel = vi.fn();
        const user = userEvent.setup();

        render(
            <ProjectForm
                project={mockProject}
                onSubmit={vi.fn()}
                onCancel={handleCancel}
            />
        );

        await user.click(screen.getByRole("button", { name: "Annuler" }));

        expect(handleCancel).toHaveBeenCalledOnce();
    });
});
