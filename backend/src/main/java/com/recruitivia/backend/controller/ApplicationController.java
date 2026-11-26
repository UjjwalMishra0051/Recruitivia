package com.recruitivia.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.recruitivia.backend.dto.ApplicationResponse;
import com.recruitivia.backend.dto.ApplicationStatusRequest;
import com.recruitivia.backend.service.ApplicationService;

import jakarta.validation.Valid;

@RestController
public class ApplicationController {

    private final ApplicationService applicationService;

    public ApplicationController(ApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    @PostMapping("/api/jobs/{jobId}/apply")
    @PreAuthorize("hasRole('APPLICANT')")
    public ResponseEntity<ApplicationResponse> apply(Authentication authentication,
                                                     @PathVariable Long jobId) {
        ApplicationResponse created = applicationService.apply(authentication.getName(), jobId);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/api/applications/mine")
    @PreAuthorize("hasRole('APPLICANT')")
    public List<ApplicationResponse> getMyApplications(Authentication authentication) {
        return applicationService.getMyApplications(authentication.getName());
    }

    @GetMapping("/api/jobs/{jobId}/applications")
    @PreAuthorize("hasRole('EMPLOYER')")
    public List<ApplicationResponse> getApplicationsForJob(Authentication authentication,
                                                           @PathVariable Long jobId) {
        return applicationService.getApplicationsForJob(authentication.getName(), jobId);
    }

    @PatchMapping("/api/applications/{id}/status")
    @PreAuthorize("hasRole('EMPLOYER')")
    public ApplicationResponse updateStatus(Authentication authentication,
                                            @PathVariable Long id,
                                            @Valid @RequestBody ApplicationStatusRequest request) {
        return applicationService.updateStatus(authentication.getName(), id, request.getStatus());
    }
}