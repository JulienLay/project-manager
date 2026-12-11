package com.projectmanager.backend.security;

import com.projectmanager.backend.entity.Role;
import com.projectmanager.backend.entity.User;
import com.projectmanager.backend.exception.ResourceNotFoundException;
import com.projectmanager.backend.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
public class CustomUserDetailsServiceTest {
    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private CustomUserDetailsService customUserDetailsService;

    @Test
    void shouldLoadUserByUsername() {
        // Given
        User user = new User();
        user.setEmail("test@example.com");
        user.setPassword("hashedPassword");
        user.setRole(Role.USER);

        when(userRepository.findByEmail(user.getEmail())).thenReturn(Optional.of(user));

        // When
        UserDetails userDetails = customUserDetailsService.loadUserByUsername(user.getEmail());

        //Then
        assertInstanceOf(CustomUserDetails.class, userDetails);
        assertEquals("test@example.com", userDetails.getUsername());
        verify(userRepository).findByEmail(user.getEmail());
    }

    @Test
    void shouldThrowExceptionWhenUserNotFound() {
        // Given
        User user = new User();
        user.setEmail("unknown@example.com");
        user.setPassword("hashedPassword");
        user.setRole(Role.USER);

        when(userRepository.findByEmail(user.getEmail())).thenReturn(Optional.empty());

        // When
        UsernameNotFoundException exception = assertThrows(UsernameNotFoundException.class, () -> customUserDetailsService.loadUserByUsername(user.getEmail()));

        //Then
        assertEquals("User not found: unknown@example.com", exception.getMessage());
        verify(userRepository).findByEmail(user.getEmail());
    }
}