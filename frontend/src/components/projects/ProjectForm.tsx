import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { Project, ProjectInput, ProjectStatus } from "../../types/Project";

interface ProjectFormProps {
    project: Project | null;
    onSubmit: (project: ProjectInput) => Promise<void>;
    onCancel: () => void;
}

function ProjectForm({ project, onSubmit, onCancel }: ProjectFormProps) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [status, setStatus] = useState<ProjectStatus>("PLANNED");
    const [nameError, setNameError] = useState<string | null>(null);

    useEffect(() => {
        if (project) {
            setName(project.name);
            setDescription(project.description);
            setStatus(project.status);
        } else {
            setName("");
            setDescription("");
            setStatus("PLANNED");
        }
    }, [project]);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (name.trim().length < 3) {
            setNameError("Le nom doit contenir au moins 3 caractères.");
            return;
        }

        setNameError(null);

        try {
            await onSubmit({
                name,
                description,
                status
            });

            if (!project) {
                setName("");
                setDescription("");
                setStatus("PLANNED");
            }
        } catch {
            // L'erreur est gérée par le composant parent.
        }
    };

    return (
        <form className="project-form" onSubmit={handleSubmit}>
            <h2>{project ? "Modifier le projet" : "Nouveau projet"}</h2>

            <div>
                <label htmlFor="name">Nom du projet</label>
                <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(event) => {
                        const value = event.target.value;
                        setName(value);

                        if (value.trim() !== "") {
                            setNameError(null);
                        }
                    }}
                    required
                    minLength={3}
                    maxLength={100}
                />
                {nameError && <p className="error-message">{nameError}</p>}
            </div>

            <div>
                <label htmlFor="description">Description</label>
                <textarea
                    id="description"
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    maxLength={500}
                />
                <p className="character-counter">
                    {description.length} / 500 caractères
                </p>
            </div>

            <div>
                <label htmlFor="status">Statut</label>
                <select
                    id="status"
                    value={status}
                    onChange={(event) => setStatus(event.target.value as ProjectStatus)}
                >
                    <option value="PLANNED">Planifié</option>
                    <option value="IN_PROGRESS">En cours</option>
                    <option value="COMPLETED">Terminé</option>
                </select>
            </div>

            <div className="project-form-actions">
                <button type="submit" className="submit-button">
                    {project ? "Enregistrer les modifications" : "Créer le projet"}
                </button>

                {project && (
                    <button
                        type="button"
                        className="cancel-button"
                        onClick={onCancel}
                    >
                        Annuler
                    </button>
                )}
            </div>
        </form>
    );
}

export default ProjectForm;