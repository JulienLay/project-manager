package com.projectmanager.backend.repository;

import com.projectmanager.backend.entity.Project;
import com.projectmanager.backend.enums.ProjectStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProjectRepository extends JpaRepository<Project, Long> {
    Page<Project> findByNameContainingIgnoreCase(String keyword, Pageable pageable);
    Page<Project> findByStatus(ProjectStatus status, Pageable pageable);
    Page<Project> findByNameContainingIgnoreCaseAndStatus(String keyword, ProjectStatus status, Pageable pageable);
}