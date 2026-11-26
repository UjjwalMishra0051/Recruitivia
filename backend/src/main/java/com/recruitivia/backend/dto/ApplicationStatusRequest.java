package com.recruitivia.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public class ApplicationStatusRequest {

    @NotBlank(message = "Status is required")
    @Pattern(regexp = "SHORTLISTED|REJECTED", message = "Status must be SHORTLISTED or REJECTED")
    private String status;

    public ApplicationStatusRequest() {
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}