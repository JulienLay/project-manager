
package com.projectmanager.backend.service;

import com.projectmanager.backend.entity.Project;
import com.projectmanager.backend.enums.ProjectPriority;
import com.projectmanager.backend.enums.ProjectStatus;
import com.projectmanager.backend.exception.ResourceNotFoundException;
import com.projectmanager.backend.repository.ProjectRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProjectServiceTest {

    @Mock
    private ProjectRepository projectRepository;

    @InjectMocks
    private ProjectService projectService;

    @Test
    void shouldSearchProjectsByNameAndStatus() {
        // Given
        String keyword = "Java";
        ProjectStatus status = ProjectStatus.IN_PROGRESS;
        Pageable pageable = PageRequest.of(0, 10);

        Page<Project> expected = new PageImpl<>(List.of(new Project()));

        when(projectRepository.findByNameContainingIgnoreCaseAndStatus(
                keyword, status, pageable
        )).thenReturn(expected);

        // When
        Page<Project> result = projectService.getProjects(keyword, status, pageable);

        // Then
        assertEquals(expected, result);
        verify(projectRepository).findByNameContainingIgnoreCaseAndStatus(
                keyword, status, pageable
        );
    }

    @Test
    void shouldSearchProjectsByName() {
        // Given
        String keyword = "Java";
        Pageable pageable = PageRequest.of(0, 10);
        Page<Project> expected = new PageImpl<>(List.of(new Project()));

        when(projectRepository.findByNameContainingIgnoreCase(keyword, pageable))
                .thenReturn(expected);

        // When
        Page<Project> result = projectService.getProjects(keyword, null, pageable);

        // Then
        assertEquals(expected, result);
        verify(projectRepository).findByNameContainingIgnoreCase(keyword, pageable);
        verify(projectRepository, never()).findByStatus(any(), any());
    }

    @Test
    void shouldFilterProjectsByStatus() {
        // Given
        ProjectStatus status = ProjectStatus.IN_PROGRESS;
        Pageable pageable = PageRequest.of(0, 10);
        Page<Project> expected = new PageImpl<>(List.of(new Project()));

        when(projectRepository.findByStatus(status, pageable)).thenReturn(expected);

        // When
        Page<Project> result = projectService.getProjects(null, status, pageable);

        // Then
        assertEquals(expected, result);
        verify(projectRepository).findByStatus(status, pageable);
        verify(projectRepository, never()).findByNameContainingIgnoreCase(anyString(), any());
    }

    @Test
    void shouldReturnAllProjectsWithPagination() {
        // Given
        Pageable pageable = PageRequest.of(0, 10);
        Page<Project> expected = new PageImpl<>(List.of(
                new Project(),
                new Project()
        ));

        when(projectRepository.findAll(pageable)).thenReturn(expected);

        // When
        Page<Project> result = projectService.getProjects(null, null, pageable);

        // Then
        assertEquals(2, result.getContent().size());
        assertEquals(2, result.getTotalElements());
        assertEquals(1, result.getTotalPages());

        verify(projectRepository).findAll(pageable);
    }

    @Test
    void shouldIgnoreBlankKeyword() {
        // Given
        Pageable pageable = PageRequest.of(0, 10);
        Page<Project> expected = new PageImpl<>(List.of(new Project()));

        when(projectRepository.findAll(pageable)).thenReturn(expected);

        // When
        Page<Project> result = projectService.getProjects("   ", null, pageable);

        // Then
        assertEquals(expected, result);
        verify(projectRepository).findAll(pageable);
        verify(projectRepository, never())
                .findByNameContainingIgnoreCase(anyString(), any());
    }

    @Test
    void shouldReturnProjectById() {
        // Given : préparation des données et du comportement des mocks
        Project project = new Project();
        project.setId(1L);

        when(projectRepository.findById(1L)).thenReturn(Optional.of(project));

        // When : exécution de la méthode du service
        Project result = projectService.getProjectById(1L);

        // Then : vérification du résultat et des interactions avec le repository
        assertEquals(1L, result.getId());
        verify(projectRepository).findById(1L);
    }

    @Test
    void shouldThrowExceptionWhenProjectNotFound() {
        // Given : préparation des données et du comportement des mocks
        when(projectRepository.findById(99L)).thenReturn(Optional.empty());

        // When : exécution de la méthode du service
        ResourceNotFoundException exception = assertThrows(ResourceNotFoundException.class, () -> {
            projectService.getProjectById(99L);
        });

        // Then : vérification du résultat et des interactions avec le repository
        assertEquals("Project not found", exception.getMessage());
        verify(projectRepository).findById(99L);
    }

    @Test
    void shouldCreateProject() {
        // Given : préparation des données et du comportement des mocks
        Project project = new Project();

        when(projectRepository.save(project)).thenReturn(project);

        // When : exécution de la méthode du service
        Project result = projectService.createProject(project);

        // Then : vérification du résultat et des interactions avec le repository
        assertEquals(project, result);
        verify(projectRepository).save(project);
    }

    @Test
    void shouldUpdateProject() {
        // Given : préparation des données et du comportement des mocks
        Project existingProject = new Project();
        existingProject.setId(1L);
        existingProject.setName("Ancien projet");
        existingProject.setDescription("Ancienne description");
        existingProject.setStatus(ProjectStatus.PLANNED);
        existingProject.setPriority(ProjectPriority.LOW);

        Project projectDetails = new Project();
        projectDetails.setId(1L);
        projectDetails.setName("Nouveau projet");
        projectDetails.setDescription("Nouvelle description");
        projectDetails.setStatus(ProjectStatus.IN_PROGRESS);
        projectDetails.setPriority(ProjectPriority.HIGH);

        when(projectRepository.findById(1L)).thenReturn(Optional.of(existingProject));
        when(projectRepository.save(existingProject)).thenReturn(existingProject);

        // When : exécution de la méthode du service
        Project result = projectService.updateProject(1L, projectDetails);

        // Then : vérification du résultat et des interactions avec le repository
        assertEquals("Nouveau projet", result.getName());
        assertEquals("Nouvelle description", result.getDescription());
        assertEquals(ProjectStatus.IN_PROGRESS, result.getStatus());
        assertEquals(ProjectPriority.HIGH, result.getPriority());
        assertEquals(1L, result.getId());
        verify(projectRepository).save(existingProject);
    }

    @Test
    void shouldThrowExceptionWhenUpdatingProjectNotFound() {
        // Given : préparation des données et du comportement des mocks
        Project projectDetails = new Project();
        projectDetails.setId(1L);
        projectDetails.setName("Nouveau projet");
        projectDetails.setDescription("Nouvelle description");
        projectDetails.setStatus(ProjectStatus.IN_PROGRESS);

        when(projectRepository.findById(99L)).thenReturn(Optional.empty());

        // When : exécution de la méthode du service
        ResourceNotFoundException exception = assertThrows(ResourceNotFoundException.class, () -> {
            projectService.updateProject(99L, projectDetails);
        });

        // Then : vérification du résultat et des interactions avec le repository
        assertEquals("Project not found", exception.getMessage());
        verify(projectRepository, never()).save(any(Project.class));
        verify(projectRepository).findById(99L);
    }

    @Test
    void shouldDeleteProject() {
        // Given : préparation des données et du comportement des mocks
        when(projectRepository.existsById(1L)).thenReturn(true);

        // When : exécution de la méthode du service
        projectService.deleteProject(1L);

        // Then : vérification du résultat et des interactions avec le repository
        verify(projectRepository).deleteById(1L);
    }

    @Test
    void shouldThrowExceptionWhenDeletingProjectNotFound() {
        // Given : préparation des données et du comportement des mocks
        when(projectRepository.existsById(99L)).thenReturn(false);

        // When : exécution de la méthode du service
        ResourceNotFoundException exception = assertThrows(ResourceNotFoundException.class, () -> {
            projectService.deleteProject(99L);
        });

        // Then : vérification du résultat et des interactions avec le repository
        assertEquals("Project not found", exception.getMessage());
        verify(projectRepository, never()).deleteById(99L);
    }
}