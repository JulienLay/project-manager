package com.projectmanager.backend.service;

import com.projectmanager.backend.entity.Project;
import com.projectmanager.backend.enums.ProjectStatus;
import com.projectmanager.backend.exception.ResourceNotFoundException;
import com.projectmanager.backend.repository.ProjectRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProjectService {
    private final ProjectRepository projectRepository;

    public ProjectService(ProjectRepository projectRepository) {
        this.projectRepository = projectRepository;
    }

    public List<Project> getAllProjects() {
        return this.projectRepository.findAll();
    }

    public Project getProjectById(Long id) {
        return this.projectRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Project not found"));
    }

    public Page<Project> getProjects(String keyword, ProjectStatus status, Pageable pageable) {
        if (keyword != null && keyword.isBlank()) {
            keyword = null;
        }

        if (keyword != null && status != null) {
            return projectRepository.findByNameContainingIgnoreCaseAndStatus(keyword, status, pageable);
        } else if (keyword != null) {
            return projectRepository.findByNameContainingIgnoreCase(keyword, pageable);
        } else if (status != null) {
            return projectRepository.findByStatus(status, pageable);
        }
        return projectRepository.findAll(pageable);
    }

    public Project createProject(Project project) {
        return this.projectRepository.save(project);
    }

    public Project updateProject(Long id, Project projectDetails) {
        Project project = this.projectRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Project not found"));
        project.setName(projectDetails.getName());
        project.setDescription(projectDetails.getDescription());
        project.setStatus(projectDetails.getStatus());
        project.setPriority(projectDetails.getPriority());
        return this.projectRepository.save(project);
    }

    public void deleteProject(Long id) {
        if (this.projectRepository.existsById(id)) {
            this.projectRepository.deleteById(id);
        } else {
            throw new ResourceNotFoundException("Project not found");
        }
    }
}
