package com.projectmanager.backend.service;

import com.projectmanager.backend.dto.LoginRequest;
import com.projectmanager.backend.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthService(AuthenticationManager authenticationManager, JwtService jwtService) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    public String authenticate(LoginRequest request) {

        // Crée un objet contenant les identifiants fournis par le client
        UsernamePasswordAuthenticationToken authenticationToken =
                new UsernamePasswordAuthenticationToken(
                        request.email(),
                        request.password()
                );

        // Vérifie les identifiants auprès de Spring Security
        Authentication authentication =
                authenticationManager.authenticate(authenticationToken);

        // Génère un JWT à partir de l'identité authentifiée
        return jwtService.generateToken(authentication.getName());
    }
}