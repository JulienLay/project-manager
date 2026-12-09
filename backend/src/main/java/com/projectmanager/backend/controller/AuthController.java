package com.projectmanager.backend.controller;

import com.projectmanager.backend.dto.LoginRequest;
import com.projectmanager.backend.service.AuthService;
import com.projectmanager.backend.service.UserService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.projectmanager.backend.dto.RegisterRequest;
import com.projectmanager.backend.dto.UserResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;
    private final AuthService authService;

    public AuthController(UserService userService, AuthService authService) {
        this.userService = userService;
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<UserResponse> register(@Valid @RequestBody RegisterRequest request) {
        UserResponse response = userService.register(
                request.email(),
                request.password()
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Authentifie l'utilisateur et renvoie son JWT
    @PostMapping("/login")
    public ResponseEntity<String> login(@Valid @RequestBody LoginRequest request) {
        String token = authService.authenticate(request);
        return ResponseEntity.ok(token);
    }
}