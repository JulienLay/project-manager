package com.projectmanager.backend.security;

import com.projectmanager.backend.entity.Role;
import com.projectmanager.backend.entity.User;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.GrantedAuthority;

import java.util.Collection;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.assertEquals;

class CustomUserDetailsTest {

    @Test
    void shouldReturnRoleUserAuthority() {
        // Given
        User user = new User();
        user.setEmail("test@example.com");
        user.setPassword("hashedPassword");
        user.setRole(Role.USER);
        CustomUserDetails customUserDetails = new CustomUserDetails(user);

        // When
        Collection<? extends GrantedAuthority> authorities = customUserDetails.getAuthorities();

        // Then
        assertEquals(1, authorities.size());

        assertTrue(authorities.stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(auth -> auth.equals("ROLE_USER")));
    }

    @Test
    void shouldReturnEmail() {
        // Given
        User user = new User();
        user.setEmail("test@example.com");
        user.setPassword("hashedPassword");
        user.setRole(Role.USER);
        CustomUserDetails customUserDetails = new CustomUserDetails(user);

        // When
        String username = customUserDetails.getUsername();

        // Then
        assertEquals("test@example.com", username);
    }

    @Test
    void shouldReturnPassword() {
        // Given
        User user = new User();
        user.setEmail("test@example.com");
        user.setPassword("hashedPassword");
        user.setRole(Role.USER);
        CustomUserDetails customUserDetails = new CustomUserDetails(user);

        // When
        String password = customUserDetails.getPassword();

        // Then
        assertEquals("hashedPassword", password);
    }

    @Test
    void shouldIndicateAccountIsNonExpired() {
        // Given
        User user = new User();
        user.setEmail("test@example.com");
        user.setPassword("hashedPassword");
        user.setRole(Role.USER);
        CustomUserDetails customUserDetails = new CustomUserDetails(user);

        // When
        boolean expired = customUserDetails.isAccountNonExpired();

        // Then
        assertTrue(expired);
    }

    @Test
    void shouldIndicateAccountIsNonLocked() {
        // Given
        User user = new User();
        user.setEmail("test@example.com");
        user.setPassword("hashedPassword");
        user.setRole(Role.USER);
        CustomUserDetails customUserDetails = new CustomUserDetails(user);

        // When
        boolean locked = customUserDetails.isAccountNonLocked();

        // Then
        assertTrue(locked);
    }

    @Test
    void shouldIndicateCredentialsAreNonExpired() {
        // Given
        User user = new User();
        user.setEmail("test@example.com");
        user.setPassword("hashedPassword");
        user.setRole(Role.USER);
        CustomUserDetails customUserDetails = new CustomUserDetails(user);

        // When
        boolean expired = customUserDetails.isCredentialsNonExpired();

        // Then
        assertTrue(expired);
    }

    @Test
    void shouldIndicateAccountIsEnabled() {
        // Given
        User user = new User();
        user.setEmail("test@example.com");
        user.setPassword("hashedPassword");
        user.setRole(Role.USER);
        CustomUserDetails customUserDetails = new CustomUserDetails(user);

        // When
        boolean enabled = customUserDetails.isEnabled();

        // Then
        assertTrue(enabled);
    }
}