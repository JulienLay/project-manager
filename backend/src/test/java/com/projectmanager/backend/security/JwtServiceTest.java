package com.projectmanager.backend.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.test.util.ReflectionTestUtils;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import io.jsonwebtoken.ExpiredJwtException;

import java.util.Date;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    private JwtService jwtService;

    @BeforeEach
    void setUp() {
        jwtService = new JwtService();

        ReflectionTestUtils.setField(
                jwtService,
                "secret",
                "VGhpc0lzQVNlY3JldEtleUZvclRlc3RzMTIzNDU2Nzg5MDE="
        );
    }

    @Test
    void shouldGenerateAndExtractUsername() {
        // Given
        String email = "test@example.com";

        // When
        String token = jwtService.generateToken(email);
        String extractedEmail = jwtService.extractUsername(token);

        // Then
        assertEquals(email, extractedEmail);
    }

    @Test
    void shouldValidateTokenForCorrectUser() {
        // Given
        String email = "test@example.com";
        String token = jwtService.generateToken(email);

        UserDetails userDetails = User.withUsername(email)
                .password("password")
                .roles("USER")
                .build();

        // When
        boolean result = jwtService.isTokenValid(token, userDetails);

        // Then
        assertTrue(result);
    }

    @Test
    void shouldRejectTokenForAnotherUser() {
        // Given
        String token = jwtService.generateToken("test@example.com");

        UserDetails anotherUser = User.withUsername("another@example.com")
                .password("password")
                .roles("USER")
                .build();

        // When
        boolean result = jwtService.isTokenValid(token, anotherUser);

        // Then
        assertFalse(result);
    }

    @Test
    void shouldRejectExpiredToken() {
        // Given
        String email = "test@example.com";

        UserDetails userDetails = User.withUsername(email)
                .password("password")
                .roles("USER")
                .build();

        String expiredToken = Jwts.builder()
                .subject(email)
                .issuedAt(new Date(System.currentTimeMillis() - 10_000))
                .expiration(new Date(System.currentTimeMillis() - 5_000))
                .signWith(
                        Keys.hmacShaKeyFor(
                                Decoders.BASE64.decode(
                                        "VGhpc0lzQVNlY3JldEtleUZvclRlc3RzMTIzNDU2Nzg5MDE="
                                )
                        ),
                        Jwts.SIG.HS256
                )
                .compact();

        // When / Then
        assertThrows(
                ExpiredJwtException.class,
                () -> jwtService.isTokenValid(expiredToken, userDetails)
        );
    }
}