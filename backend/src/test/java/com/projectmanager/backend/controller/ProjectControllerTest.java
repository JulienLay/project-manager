
package com.projectmanager.backend.controller;

import com.projectmanager.backend.entity.Project;
import com.projectmanager.backend.enums.ProjectPriority;
import com.projectmanager.backend.enums.ProjectStatus;
import com.projectmanager.backend.exception.ResourceNotFoundException;
import com.projectmanager.backend.security.JwtService;
import com.projectmanager.backend.service.ProjectService;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.MediaType;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.util.List;

import static org.hamcrest.Matchers.hasSize;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(ProjectController.class)
public class ProjectControllerTest {

    @Autowired
    MockMvc mockMvc;

    @MockitoBean
    ProjectService projectService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private UserDetailsService userDetailsService;

    @Test
    void shouldReturnAllProjects() throws Exception {
        // Given
        Project projectA = new Project();
        projectA.setName("Projet A");
        projectA.setDescription("Description A");
        projectA.setStatus(ProjectStatus.PLANNED);

        Project projectB = new Project();
        projectB.setName("Projet B");
        projectB.setDescription("Description B");
        projectB.setStatus(ProjectStatus.IN_PROGRESS);

        List<Project> projects = List.of(projectA, projectB);

        Pageable pageable = PageRequest.of(0, 10);

        Page<Project> projectPage = new PageImpl<>(
                projects,
                pageable,
                projects.size()
        );

        when(projectService.getProjects(null, null, pageable))
                .thenReturn(projectPage);

        // When
        ResultActions response = mockMvc.perform(get("/api/projects"));

        // Then
        response.andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(2)))
                .andExpect(jsonPath("$.content[0].name").value("Projet A"))
                .andExpect(jsonPath("$.content[0].description").value("Description A"))
                .andExpect(jsonPath("$.content[0].status").value("PLANNED"))
                .andExpect(jsonPath("$.content[1].name").value("Projet B"))
                .andExpect(jsonPath("$.content[1].description").value("Description B"))
                .andExpect(jsonPath("$.content[1].status").value("IN_PROGRESS"))
                .andExpect(jsonPath("$.totalElements").value(2))
                .andExpect(jsonPath("$.totalPages").value(1));

        verify(projectService).getProjects(null, null, pageable);
    }

    @Test
    void shouldReturnProjectById() throws Exception {
        // Given : préparation des données et du comportement du mock
        Project projectTest = new Project();
        projectTest.setId(1L);
        projectTest.setName("Projet Test");
        projectTest.setDescription("Description Test");
        projectTest.setStatus(ProjectStatus.PLANNED);

        when(projectService.getProjectById(1L)).thenReturn(projectTest);

        // When : exécution de la requête HTTP
        ResultActions response = mockMvc.perform(get("/api/projects/1"));

        // Then : vérification de la réponse HTTP et du résultat JSON
        response.andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Projet Test"))
                .andExpect(jsonPath("$.description").value("Description Test"))
                .andExpect(jsonPath("$.status").value("PLANNED"));

        verify(projectService).getProjectById(1L);
    }

    @Test
    void shouldReturn404WhenProjectNotFound() throws Exception {
        // Given : préparation des données et du comportement du mock
        when(projectService.getProjectById(999L))
                .thenThrow(new ResourceNotFoundException("Project not found"));

        // When : exécution de la requête HTTP
        ResultActions response = mockMvc.perform(get("/api/projects/999"));

        // Then : vérification de la réponse HTTP et du message d'erreur
        response.andExpect(status().isNotFound())
                .andExpect(content().string("Project not found"));

        verify(projectService).getProjectById(999L);
    }

    @Test
    void shouldCreateProject() throws Exception {
        // Given : préparation des données et du comportement du mock
        Project projectResponse = new Project();
        projectResponse.setId(1L);
        projectResponse.setName("Projet Test");
        projectResponse.setDescription("Description Test");
        projectResponse.setStatus(ProjectStatus.PLANNED);
        projectResponse.setPriority(ProjectPriority.HIGH);

        when(projectService.createProject(any(Project.class))).thenReturn(projectResponse);

        // When : exécution de la requête HTTP
        String json = """
                {
                    "name": "Projet Test",
                    "description": "Description Test",
                    "status": "PLANNED",
                    "priority": "HIGH"
                }
                """;

        ResultActions response = mockMvc.perform(post("/api/projects")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json));

        // Then : vérification de la réponse HTTP et du résultat JSON
        response.andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Projet Test"))
                .andExpect(jsonPath("$.description").value("Description Test"))
                .andExpect(jsonPath("$.status").value("PLANNED"))
                .andExpect(jsonPath("$.priority").value("HIGH"));

        verify(projectService).createProject(any(Project.class));
    }

    @Test
    void shouldCreateProjectWithDefaultPriority() throws Exception {
        // Given : le service renvoie un projet avec la priorité par défaut
        Project projectResponse = new Project();
        projectResponse.setId(1L);
        projectResponse.setName("Projet Test");
        projectResponse.setDescription("Description Test");
        projectResponse.setStatus(ProjectStatus.PLANNED);
        projectResponse.setPriority(ProjectPriority.MEDIUM);

        when(projectService.createProject(any(Project.class))).thenReturn(projectResponse);

        // When : création sans préciser la priorité
        String json = """
            {
                "name": "Projet Test",
                "description": "Description Test",
                "status": "PLANNED"
            }
            """;

        ResultActions response = mockMvc.perform(post("/api/projects")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json));

        // Then : la priorité renvoyée est MEDIUM
        response.andExpect(status().isOk())
                .andExpect(jsonPath("$.priority").value("MEDIUM"));

        ArgumentCaptor<Project> projectCaptor = ArgumentCaptor.forClass(Project.class);

        verify(projectService).createProject(projectCaptor.capture());

        assertEquals(ProjectPriority.MEDIUM, projectCaptor.getValue().getPriority());
    }

    @Test
    void shouldRejectInvalidPriority() throws Exception {
        // Given : une priorité qui n'existe pas dans l'enum
        String json = """
            {
                "name": "Projet Test",
                "description": "Description Test",
                "status": "PLANNED",
                "priority": "URGENT"
            }
            """;

        // When : envoi de la requête
        ResultActions response = mockMvc.perform(post("/api/projects")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json));

        // Then : la requête est rejetée
        response.andExpect(status().isBadRequest());

        verifyNoInteractions(projectService);
    }

    @Test
    void shouldReturn400WhenCreatingProjectWithInvalidData() throws Exception {
        // Given : aucune préparation nécessaire

        // When : exécution de la requête HTTP
        ResultActions response = mockMvc.perform(post("/api/projects")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                        "name": "",
                        "description": "Description du projet",
                        "status": "PLANNED"
                    }
                    """));

        // Then : vérification de la réponse HTTP et des interactions avec le service
        response.andExpect(status().isBadRequest());

        verify(projectService, never()).createProject(any(Project.class));
    }

    @Test
    void shouldReturn400WhenCreatingProjectWithInvalidStatus() throws Exception {
        // Given / When
        ResultActions response = mockMvc.perform(post("/api/projects")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                {
                    "name": "Projet Test",
                    "description": "Description valide",
                    "status": "INVALID"
                }
                """));

        // Then
        response.andExpect(status().isBadRequest());

        verify(projectService, never()).createProject(any(Project.class));
    }

    @Test
    void shouldReturn400WhenCreatingProjectWithoutStatus() throws Exception {
        // Given / When
        ResultActions response = mockMvc.perform(post("/api/projects")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                {
                    "name": "Projet Test",
                    "description": "Description valide"
                }
                """));

        // Then
        response.andExpect(status().isBadRequest());

        verify(projectService, never()).createProject(any(Project.class));
    }

    @Test
    void shouldUpdateProject() throws Exception {
        // Given : préparation des données et du comportement du mock
        Project projectResponse = new Project();
        projectResponse.setId(1L);
        projectResponse.setName("Projet modifié");
        projectResponse.setDescription("Description modifiée");
        projectResponse.setStatus(ProjectStatus.IN_PROGRESS);
        projectResponse.setPriority(ProjectPriority.LOW);

        when(projectService.updateProject(eq(1L), any(Project.class)))
                .thenReturn(projectResponse);

        // When : exécution de la requête HTTP
        String json = """
                {
                    "name": "Projet modifié",
                    "description": "Description modifiée",
                    "status": "IN_PROGRESS",
                    "priority": "LOW"
                }
                """;

        ResultActions response = mockMvc.perform(put("/api/projects/1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json));

        // Then : vérification de la réponse HTTP et du résultat JSON
        response.andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Projet modifié"))
                .andExpect(jsonPath("$.description").value("Description modifiée"))
                .andExpect(jsonPath("$.status").value("IN_PROGRESS"))
                .andExpect(jsonPath("$.priority").value("LOW"));

        verify(projectService).updateProject(eq(1L), any(Project.class));
    }

    @Test
    void shouldReturn400WhenUpdatingProjectWithInvalidData() throws Exception {
        // Given : aucune préparation nécessaire

        // When : exécution de la requête HTTP
        ResultActions response = mockMvc.perform(put("/api/projects/1")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                        "name": "",
                        "description": "Description du projet",
                        "status": "PLANNED"
                    }
                    """));

        // Then : vérification de la réponse HTTP et des interactions avec le service
        response.andExpect(status().isBadRequest());

        verify(projectService, never()).updateProject(eq(1L), any(Project.class));
    }

    @Test
    void shouldDeleteProject() throws Exception {
        // Given : aucune préparation nécessaire

        // When : exécution de la requête HTTP
        ResultActions response = mockMvc.perform(delete("/api/projects/1"));

        // Then : vérification de la réponse HTTP et des interactions avec le service
        response.andExpect(status().isOk());

        verify(projectService).deleteProject(1L);
    }

    @Test
    void shouldReturn404WhenDeletingProjectNotFound() throws Exception {
        // Given : préparation des données et du comportement du mock
        doThrow(new ResourceNotFoundException("Project not found"))
                .when(projectService).deleteProject(99L);

        // When : exécution de la requête HTTP
        ResultActions response = mockMvc.perform(delete("/api/projects/99"));

        // Then : vérification de la réponse HTTP et du message d'erreur
        response.andExpect(status().isNotFound())
                .andExpect(content().string("Project not found"));

        verify(projectService).deleteProject(99L);
    }
}