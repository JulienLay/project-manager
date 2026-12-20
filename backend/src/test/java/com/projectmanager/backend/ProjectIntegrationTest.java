
package com.projectmanager.backend;

import com.projectmanager.backend.entity.Project;
import com.projectmanager.backend.enums.ProjectPriority;
import com.projectmanager.backend.enums.ProjectStatus;
import com.projectmanager.backend.repository.ProjectRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.test.context.support.WithMockUser;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class ProjectIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ProjectRepository projectRepository;

    @Test
    void shouldReturnProjectFromDatabase() throws Exception {
        // Given : création et enregistrement du projet à récupérer
        Project project = new Project();
        project.setName("Projet GET");
        project.setDescription("Test récupération");
        project.setStatus(ProjectStatus.PLANNED);
        project.setPriority(ProjectPriority.LOW);
        Project savedProject = projectRepository.save(project);

        // When : exécution de la requête HTTP
        ResultActions response = mockMvc.perform(
                get("/api/projects/" + savedProject.getId())
                        .with(user("test"))
        );

        // Then : vérification de la réponse HTTP et du résultat JSON
        response.andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Projet GET"))
                .andExpect(jsonPath("$.description").value("Test récupération"))
                .andExpect(jsonPath("$.status").value("PLANNED"))
                .andExpect(jsonPath("$.priority").value("LOW"));
    }

    @Test
    void shouldCreateProjectInDatabase() throws Exception {
        // Given : aucune préparation nécessaire, le projet sera créé par la requête POST

        // When : exécution de la requête HTTP
        mockMvc.perform(post("/api/projects")
                        .with(user("test"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
            {
                "name": "Projet intégration",
                "description": "Test d'intégration PostgreSQL",
                "status": "PLANNED",
                "priority": "HIGH"
            }
            """))

                // Then : vérification de la réponse HTTP et du résultat JSON
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Projet intégration"))
                .andExpect(jsonPath("$.description").value("Test d'intégration PostgreSQL"))
                .andExpect(jsonPath("$.status").value("PLANNED"))
                .andExpect(jsonPath("$.priority").value("HIGH"));

        // Vérification de l'enregistrement en base de données
        List<Project> projects = projectRepository.findAll();

        assertTrue(projects.stream().anyMatch(project ->
                project.getName().equals("Projet intégration")
        ));
    }

    @Test
    void shouldUpdateProjectInDatabase() throws Exception {
        // Given : création et enregistrement du projet avec ses anciennes valeurs
        Project project = new Project();
        project.setName("Ancien nom");
        project.setDescription("Ancienne description");
        project.setStatus(ProjectStatus.PLANNED);
        project.setPriority(ProjectPriority.LOW);
        Project savedProject = projectRepository.save(project);

        // When : exécution de la requête HTTP
        mockMvc.perform(put("/api/projects/" + savedProject.getId())
                        .with(user("test"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
            {
                "name": "Nouveau nom",
                "description": "Nouvelle description",
                "status": "IN_PROGRESS",
                "priority": "HIGH"
            }
            """))

                // Then : vérification de la réponse HTTP et du résultat JSON
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Nouveau nom"))
                .andExpect(jsonPath("$.description").value("Nouvelle description"))
                .andExpect(jsonPath("$.status").value("IN_PROGRESS"))
                .andExpect(jsonPath("$.priority").value("HIGH"));

        // Vérification de la mise à jour en base de données
        Project updatedProject = projectRepository.findById(savedProject.getId()).orElseThrow();

        assertEquals("Nouveau nom", updatedProject.getName());
        assertEquals("Nouvelle description", updatedProject.getDescription());
        assertEquals(ProjectStatus.IN_PROGRESS, updatedProject.getStatus());
        assertEquals(ProjectPriority.HIGH, updatedProject.getPriority());
    }

    @Test
    void shouldDeleteProjectFromDatabase() throws Exception {
        // Given : création et enregistrement du projet à supprimer
        Project project = new Project();
        project.setName("Nom a supprimer");
        project.setDescription("Description a supprimer");
        project.setStatus(ProjectStatus.PLANNED);
        Project savedProject = projectRepository.save(project);

        // When : exécution de la requête HTTP
        ResultActions response = mockMvc.perform(delete("/api/projects/" + savedProject.getId())
                .with(user("test")));

        // Then : vérification de la réponse HTTP
        response.andExpect(status().isOk());

        // Vérification de la suppression en base de données
        assertFalse(projectRepository.existsById(savedProject.getId()));
    }
}
