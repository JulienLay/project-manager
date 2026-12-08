package com.projectmanager.backend.dto;

import com.projectmanager.backend.entity.Role;

import java.time.LocalDateTime;

public record UserResponse(
        Long id,
        String email,
        Role role,
        LocalDateTime createdAt
) {
}