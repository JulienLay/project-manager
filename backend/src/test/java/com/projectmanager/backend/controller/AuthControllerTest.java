package com.projectmanager.backend.controller;

import com.projectmanager.backend.security.JwtService;
import com.projectmanager.backend.service.AuthService;
import com.projectmanager.backend.service.UserService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import com.projectmanager.backend.dto.UserResponse;
import com.projectmanager.backend.entity.Role;
import org.springframework.http.MediaType;
import java.time.LocalDateTime;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.never;
import static org.mockito.ArgumentMatchers.anyString;


@WebMvcTest(AuthController.class)
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private UserService userService;

    @MockitoBean
    private AuthService authService;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private UserDetailsService userDetailsService;

    @Test
    void shouldRegisterUserSuccessfully() throws Exception {
        // Given: une demande d'inscription valide
        UserResponse response = new UserResponse(
                1L,
                "test@example.com",
                Role.USER,
                LocalDateTime.now()
        );

        when(userService.register("test@example.com", "password123"))
                .thenReturn(response);

        // When / Then: envoyer la requête et vérifier la réponse
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                {
                    "email": "test@example.com",
                    "password": "password123"
                }
                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.email").value("test@example.com"))
                .andExpect(jsonPath("$.role").value("USER"))
                .andExpect(jsonPath("$.password").doesNotExist());
    }

    @Test
    void shouldRejectRegistrationWithInvalidData() throws Exception {
        // Given: une adresse email invalide et un mot de passe trop court

        // When / Then: la requête doit être rejetée
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                {
                    "email": "invalid-email",
                    "password": "123"
                }
                """))
                .andExpect(status().isBadRequest());

        // Le service ne doit pas être appelé
        verify(userService, never()).register(anyString(), anyString());
    }
}