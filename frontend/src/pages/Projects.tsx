import { useCallback, useEffect, useState } from "react";
import ProjectCard from "../components/projects/ProjectCard";
import ProjectForm from "../components/projects/ProjectForm";
import { getProjects, createProject, updateProject, deleteProject } from "../services/projectService";
import type { Project, ProjectInput, ProjectStatus } from "../types/Project";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import ErrorMessage from "../components/common/ErrorMessage";

function Projects() {
    const { signOut } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        signOut();
        navigate("/login");
    };

    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [hasLoaded, setHasLoaded] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [actionError, setActionError] = useState<string | null>(null);
    const [selectedProject, setSelectedProject] = useState<Project | null>(null);
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [keyword, setKeyword] = useState("");
    const [debouncedKeyword, setDebouncedKeyword] = useState("");
    const [status, setStatus] = useState<ProjectStatus | "">("");

    const loadProjects = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const data = await getProjects(
                currentPage,
                10,
                debouncedKeyword,
                status || undefined
            );

            setProjects(data.content);
            setTotalPages(data.totalPages);

            if (data.content.length === 0 && currentPage > 0) {
                setCurrentPage(currentPage - 1);
            }
        } catch {
            setError("Impossible de charger les projets.");
        } finally {
            setLoading(false);
            setHasLoaded(true);
        }
    }, [currentPage, debouncedKeyword, status]);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            setDebouncedKeyword(keyword);
        }, 400);

        return () => clearTimeout(timeoutId);
    }, [keyword]);

    useEffect(() => {
        loadProjects();
    }, [loadProjects]);

    const handleCreateProject = async (project: ProjectInput) => {
        try {
            setActionError(null);
            await createProject(project);
            await loadProjects();
        } catch {
            setActionError("Impossible de créer le projet.");
            throw new Error("Erreur lors de la création du projet");
        }
    };

    const handleUpdateProject = async (projectData: ProjectInput) => {
        if (!selectedProject) return;

        try {
            setActionError(null);
            await updateProject(selectedProject.id, projectData);
            await loadProjects();
            setSelectedProject(null);
        } catch {
            setActionError("Impossible de modifier le projet.");
            throw new Error("Erreur lors de la modification du projet");
        }
    };

    const handleDeleteProject = async (id: number) => {
        const confirmed = window.confirm(
            "Voulez-vous vraiment supprimer ce projet ?"
        );

        if (!confirmed) return;

        try {
            setActionError(null);
            await deleteProject(id);
            await loadProjects();
        } catch {
            setActionError("Impossible de supprimer le projet.");
        }
    };

    if (loading && !hasLoaded) {
        return <p>Chargement des projets...</p>;
    }

    return (
        <main className="projects-page">
            <header className="projects-header">
                <h1>Mes projets</h1>

                <button
                    className="logout-button"
                    onClick={handleLogout}
                >
                    Se déconnecter
                </button>
            </header>

            <input
                type="text"
                placeholder="Rechercher un projet..."
                value={keyword}
                onChange={(e) => {
                    setKeyword(e.target.value);
                    setCurrentPage(0);
                }}
            />

            <select
                aria-label="Filtrer par statut"
                value={status}
                onChange={(e) => {
                    setStatus(e.target.value as ProjectStatus | "");
                    setCurrentPage(0);
                }}
            >
                <option value="">Tous les statuts</option>
                <option value="PLANNED">Planifié</option>
                <option value="IN_PROGRESS">En cours</option>
                <option value="COMPLETED">Terminé</option>
            </select>

            {loading && <p>Actualisation des projets...</p>}

            <ProjectForm
                project={selectedProject}
                onSubmit={
                    selectedProject
                        ? handleUpdateProject
                        : handleCreateProject
                }
                onCancel={() => {
                    setSelectedProject(null);
                    setActionError(null);
                }}
            />

            {error && <ErrorMessage message={error} />}
            {actionError && <ErrorMessage message={actionError} />}

            {projects.length === 0 ? (
                <p>Aucun projet pour le moment.</p>
            ) : (
                <>
                    <div className="projects-grid">
                        {projects.map((project) => (
                            <ProjectCard
                                key={project.id}
                                project={project}
                                onEdit={setSelectedProject}
                                onDelete={handleDeleteProject}
                            />
                        ))}
                    </div>

                    <div className="pagination">
                        <button
                            onClick={() => setCurrentPage(currentPage - 1)}
                            disabled={currentPage === 0}
                        >
                            Précédent
                        </button>

                        <span>
                            Page {currentPage + 1} / {totalPages}
                        </span>

                        <button
                            onClick={() => setCurrentPage(currentPage + 1)}
                            disabled={currentPage + 1 >= totalPages}
                        >
                            Suivant
                        </button>
                    </div>
                </>
            )}
        </main>
    );
}

export default Projects;
