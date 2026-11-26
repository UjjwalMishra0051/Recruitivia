package com.recruitivia.backend.dto;

import java.time.LocalDateTime;

import com.recruitivia.backend.entity.Application;

public class ApplicationResponse {

    private Long id;
    private Long jobId;
    private String jobTitle;
    private String applicantName;
    private String applicantEmail;
    private String status;
    private LocalDateTime appliedAt;

    public ApplicationResponse() {
    }

    // Builds the reply from a database entity
    public ApplicationResponse(Application application) {
        this.id = application.getId();
        this.jobId = application.getJob().getId();
        this.jobTitle = application.getJob().getTitle();
        this.applicantName = application.getApplicant().getName();
        this.applicantEmail = application.getApplicant().getEmail();
        this.status = application.getStatus();
        this.appliedAt = application.getAppliedAt();
    }

    public Long getId() {
        return id;
    }

    public Long getJobId() {
        return jobId;
    }

    public String getJobTitle() {
        return jobTitle;
    }

    public String getApplicantName() {
        return applicantName;
    }

    public String getApplicantEmail() {
        return applicantEmail;
    }

    public String getStatus() {
        return status;
    }

    public LocalDateTime getAppliedAt() {
        return appliedAt;
    }
}