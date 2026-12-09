package com.projectmanager.backend.service;

import com.projectmanager.backend.dto.LoginRequest;
import com.projectmanager.backend.security.JwtService;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.any;
import static org.mockito.Mockito.argThat;

class AuthServiceTest {

    @Test
    void shouldAuthenticateUserSuccessfully() {
        // Given
        AuthenticationManager authenticationManager =
                mock(AuthenticationManager.class);

        JwtService jwtService = mock(JwtService.class);

        AuthService authService = new AuthService(authenticationManager, jwtService);

        LoginRequest request = new LoginRequest(
                "test@example.com",
                "password123"
        );

        Authentication authentication = mock(Authentication.class);

        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class)))
                .thenReturn(authentication);

        when(authentication.getName()).thenReturn("test@example.com");

        when(jwtService.generateToken("test@example.com"))
                .thenReturn("fake-jwt-token");

        // When
        String result = authService.authenticate(request);

        // Then
        assertEquals("fake-jwt-token", result);

        verify(authenticationManager).authenticate(
                argThat(token ->
                        token.getPrincipal().equals("test@example.com")
                                && token.getCredentials().equals("password123")
                )
        );

        verify(jwtService).generateToken("test@example.com");
    }
}