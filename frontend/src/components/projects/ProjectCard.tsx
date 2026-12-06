import type { Project } from "../../types/Project";

interface ProjectCardProps {
    project: Project;
    onEdit: (project: Project) => void;
    onDelete: (id: number) => void;
}

function ProjectCard({ project, onEdit, onDelete }: ProjectCardProps) {
    return (
        <article className="project-card">
            <div className="project-card-header">
                <h3>{project.name}</h3>
                <span className={`project-status ${project.status.toLowerCase()}`}>
                    {project.status}
                </span>
            </div>

            <p>{project.description}</p>

            <small>
                Créé le : {new Date(project.createdAt).toLocaleDateString("fr-FR")}
            </small>

            <div className="project-card-actions">
                <button
                    type="button"
                    className="edit-button"
                    onClick={() => onEdit(project)}
                >
                    Modifier
                </button>

                <button
                    type="button"
                    className="delete-button"
                    onClick={() => onDelete(project.id)}
                >
                    Supprimer
                </button>
            </div>
        </article>
    );
}

export default ProjectCard;