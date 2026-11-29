package com.recruitivia.backend.dto;

public class StatsResponse {

    private long totalUsers;
    private long totalJobs;
    private long openJobs;
    private long totalApplications;

    public StatsResponse() {
    }

    public StatsResponse(long totalUsers, long totalJobs, long openJobs, long totalApplications) {
        this.totalUsers = totalUsers;
        this.totalJobs = totalJobs;
        this.openJobs = openJobs;
        this.totalApplications = totalApplications;
    }

    public long getTotalUsers() {
        return totalUsers;
    }

    public long getTotalJobs() {
        return totalJobs;
    }

    public long getOpenJobs() {
        return openJobs;
    }

    public long getTotalApplications() {
        return totalApplications;
    }
}