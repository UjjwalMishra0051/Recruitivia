package com.recruitivia.backend.dto;

import java.time.LocalDateTime;

import com.recruitivia.backend.entity.JobListing;

public class JobResponse {

    private Long id;
    private String title;
    private String description;
    private String location;
    private String status;
    private LocalDateTime createdAt;
    private String employerName;

    public JobResponse() {
    }

    // Builds the reply from a database entity
    public JobResponse(JobListing job) {
        this.id = job.getId();
        this.title = job.getTitle();
        this.description = job.getDescription();
        this.location = job.getLocation();
        this.status = job.getStatus();
        this.createdAt = job.getCreatedAt();
        this.employerName = job.getEmployer().getName();
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public String getLocation() {
        return location;
    }

    public String getStatus() {
        return status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public String getEmployerName() {
        return employerName;
    }
}