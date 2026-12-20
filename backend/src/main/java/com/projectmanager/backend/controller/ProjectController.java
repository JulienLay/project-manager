package com.projectmanager.backend.controller;

import com.projectmanager.backend.dto.ProjectRequest;
import com.projectmanager.backend.dto.ProjectResponse;
import com.projectmanager.backend.entity.Project;
import com.projectmanager.backend.enums.ProjectStatus;
import com.projectmanager.backend.service.ProjectService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping(value = "/api/projects")
public class ProjectController {

    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    private ProjectResponse toProjectResponse(Project project) {
        ProjectResponse response = new ProjectResponse();
        response.setId(project.getId());
        response.setName(project.getName());
        response.setDescription(project.getDescription());
        response.setStatus(project.getStatus());
        response.setPriority(project.getPriority());
        response.setCreatedAt(project.getCreatedAt());
        return response;
    }

    @GetMapping
    public Page<ProjectResponse> getAllProjects(@RequestParam(required = false) String keyword,
                                                @RequestParam(required = false) ProjectStatus status,
                                                @PageableDefault(size = 10) Pageable pageable) {
        Page<Project> projects = projectService.getProjects(keyword, status, pageable);
        Page<ProjectResponse> projectsResponse = projects.map(this::toProjectResponse);
        return projectsResponse;
    }

    @GetMapping("/{id}")
    public ProjectResponse getProjectById(@PathVariable Long id) {
        Project project = projectService.getProjectById(id);
        return toProjectResponse(project);
    }

    @PostMapping
    public ProjectResponse createProject(@Valid @RequestBody ProjectRequest projectRequest) {
        Project newProject = new Project();
        newProject.setName(projectRequest.getName());
        newProject.setDescription(projectRequest.getDescription());
        newProject.setStatus(projectRequest.getStatus());
        newProject.setPriority(projectRequest.getPriority());
        Project savedProject = projectService.createProject(newProject);
        return toProjectResponse(savedProject);
    }

    @PutMapping("/{id}")
    public ProjectResponse updateProject(@PathVariable Long id, @Valid @RequestBody ProjectRequest projectRequest) {
        Project projectDetails = new Project();
        projectDetails.setName(projectRequest.getName());
        projectDetails.setDescription(projectRequest.getDescription());
        projectDetails.setStatus(projectRequest.getStatus());
        projectDetails.setPriority(projectRequest.getPriority());
        Project updatedProject = projectService.updateProject(id, projectDetails);
        return toProjectResponse(updatedProject);
    }

    @DeleteMapping("/{id}")
    public void deleteProject(@PathVariable Long id) {
        projectService.deleteProject(id);
    }
}
