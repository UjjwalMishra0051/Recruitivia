package com.recruitivia.backend.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.recruitivia.backend.dto.StatsResponse;
import com.recruitivia.backend.dto.UserResponse;
import com.recruitivia.backend.entity.Application;
import com.recruitivia.backend.entity.JobListing;
import com.recruitivia.backend.repository.ApplicationRepository;
import com.recruitivia.backend.repository.JobListingRepository;
import com.recruitivia.backend.repository.UserRepository;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final JobListingRepository jobListingRepository;
    private final ApplicationRepository applicationRepository;

    public AdminService(UserRepository userRepository,
                        JobListingRepository jobListingRepository,
                        ApplicationRepository applicationRepository) {
        this.userRepository = userRepository;
        this.jobListingRepository = jobListingRepository;
        this.applicationRepository = applicationRepository;
    }

    @Transactional(readOnly = true)
    public List<UserResponse> getAllUsers() {
        return userRepository.findAll()
                .stream()
                .map(UserResponse::new)
                .toList();
    }

    // Removes a job and all applications made to it
    @Transactional
    public void deleteJob(Long jobId) {
        JobListing job = jobListingRepository.findById(jobId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job not found"));

        List<Application> applications = applicationRepository.findByJobId(jobId);
        applicationRepository.deleteAll(applications);
        jobListingRepository.delete(job);
    }

    @Transactional(readOnly = true)
    public StatsResponse getStats() {
        return new StatsResponse(
                userRepository.count(),
                jobListingRepository.count(),
                jobListingRepository.countByStatus("OPEN"),
                applicationRepository.count());
    }
}