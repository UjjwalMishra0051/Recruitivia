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
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.recruitivia.backend.dto.JobRequest;
import com.recruitivia.backend.dto.JobResponse;
import com.recruitivia.backend.service.JobService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/jobs")
public class JobController {

    private final JobService jobService;

    public JobController(JobService jobService) {
        this.jobService = jobService;
    }

    @PostMapping
    @PreAuthorize("hasRole('EMPLOYER')")
    public ResponseEntity<JobResponse> createJob(Authentication authentication,
                                                 @Valid @RequestBody JobRequest request) {
        JobResponse created = jobService.createJob(authentication.getName(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping
    public List<JobResponse> getOpenJobs() {
        return jobService.getOpenJobs();
    }

    @GetMapping("/mine")
    @PreAuthorize("hasRole('EMPLOYER')")
    public List<JobResponse> getMyJobs(Authentication authentication) {
        return jobService.getMyJobs(authentication.getName());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('EMPLOYER')")
    public JobResponse updateJob(Authentication authentication,
                                 @PathVariable Long id,
                                 @Valid @RequestBody JobRequest request) {
        return jobService.updateJob(authentication.getName(), id, request);
    }

    @PatchMapping("/{id}/close")
    @PreAuthorize("hasRole('EMPLOYER')")
    public JobResponse closeJob(Authentication authentication, @PathVariable Long id) {
        return jobService.closeJob(authentication.getName(), id);
    }
}
