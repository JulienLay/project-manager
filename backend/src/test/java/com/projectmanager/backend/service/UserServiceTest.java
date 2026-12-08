package com.projectmanager.backend.service;

import com.projectmanager.backend.dto.UserResponse;
import com.projectmanager.backend.entity.Role;
import com.projectmanager.backend.entity.User;
import com.projectmanager.backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class UserServiceTest {

    private UserRepository userRepository;
    private PasswordEncoder passwordEncoder;
    private UserService userService;

    @BeforeEach
    void setUp() {
        userRepository = mock(UserRepository.class);
        passwordEncoder = mock(PasswordEncoder.class);

        userService = new UserService(userRepository, passwordEncoder);
    }

    @Test
    void shouldRegisterUserSuccessfully() {
        // Given: un email disponible et un mot de passe encodé
        String email = "test@example.com";
        String rawPassword = "password123";
        String encodedPassword = "encodedPassword";

        when(userRepository.existsByEmail(email)).thenReturn(false);
        when(passwordEncoder.encode(rawPassword)).thenReturn(encodedPassword);

        User savedUser = new User();
        savedUser.setEmail(email);
        savedUser.setPassword(encodedPassword);
        savedUser.setRole(Role.USER);

        when(userRepository.save(any(User.class))).thenReturn(savedUser);

        // When: on inscrit l'utilisateur
        UserResponse response = userService.register(email, rawPassword);

        // Then: les bonnes données sont enregistrées et renvoyées
        assertEquals(email, response.email());
        assertEquals(Role.USER, response.role());

        verify(passwordEncoder).encode(rawPassword);
        verify(userRepository).save(argThat(user ->
                user.getEmail().equals(email)
                        && user.getPassword().equals(encodedPassword)
                        && user.getRole() == Role.USER
        ));
    }

    @Test
    void shouldRejectRegistrationWhenEmailAlreadyExists() {
        // Given: un email déjà utilisé
        String email = "test@example.com";
        String password = "password123";

        when(userRepository.existsByEmail(email)).thenReturn(true);

        // When / Then: l'inscription doit être refusée
        assertThrows(
                IllegalArgumentException.class,
                () -> userService.register(email, password)
        );

        // Aucun encodage ni enregistrement ne doit avoir lieu
        verify(passwordEncoder, never()).encode(anyString());
        verify(userRepository, never()).save(any(User.class));
    }
}