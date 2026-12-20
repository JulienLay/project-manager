import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ProjectCard from "./ProjectCard";
import type { Project } from "../../types/Project";

const mockProject: Project = {
  id: 1,
  name: "Project Alpha",
  description: "A test project",
  status: "IN_PROGRESS",
  createdAt: "2026-01-15T10:00:00",
  priority: "MEDIUM",
};

describe("ProjectCard", () => {
  it("should display project information", () => {
    render(
      <ProjectCard project={mockProject} onEdit={vi.fn()} onDelete={vi.fn()} />,
    );

    expect(
      screen.getByRole("heading", { name: "Project Alpha" }),
    ).toBeInTheDocument();
    expect(screen.getByText("A test project")).toBeInTheDocument();
    expect(screen.getByText("IN_PROGRESS")).toBeInTheDocument();
    expect(screen.getByText(/Créé le/)).toBeInTheDocument();
  });

  it("should call onEdit with the project when clicking on Modify", async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();

    render(
      <ProjectCard project={mockProject} onEdit={onEdit} onDelete={vi.fn()} />,
    );

    await user.click(screen.getByRole("button", { name: "Modifier" }));

    expect(onEdit).toHaveBeenCalledOnce();
    expect(onEdit).toHaveBeenCalledWith(mockProject);
  });

  it("should call onDelete with the project id when clicking on Delete", async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();

    render(
      <ProjectCard
        project={mockProject}
        onEdit={vi.fn()}
        onDelete={onDelete}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Supprimer" }));

    expect(onDelete).toHaveBeenCalledOnce();
    expect(onDelete).toHaveBeenCalledWith(1);
  });

  it("should display the project priority", () => {
    // Given
    const project = { ...mockProject, priority: "HIGH" as const };

    // When
    render(
      <ProjectCard project={project} onEdit={vi.fn()} onDelete={vi.fn()} />,
    );

    // Then
    expect(screen.getByText("Priorité : HIGH")).toBeInTheDocument();
  });
});
