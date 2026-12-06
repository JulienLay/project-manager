package com.projectmanager.backend.controller;

import com.projectmanager.backend.dto.HealthResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping(value = "/api/health")
public class HealthController {

    @GetMapping
    public HealthResponse health() {
        String status = "UP";
        String message = "Project Manager API is running";
        HealthResponse response = new HealthResponse();

        response.setStatus(status);
        response.setMessage(message);
        return response;
    }
}
