package com.recruitivia.backend.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.recruitivia.backend.dto.JobRequest;
import com.recruitivia.backend.dto.JobResponse;
import com.recruitivia.backend.entity.JobListing;
import com.recruitivia.backend.entity.User;
import com.recruitivia.backend.repository.JobListingRepository;
import com.recruitivia.backend.repository.UserRepository;

@Service
public class JobService {

    private final JobListingRepository jobListingRepository;
    private final UserRepository userRepository;

    public JobService(JobListingRepository jobListingRepository, UserRepository userRepository) {
        this.jobListingRepository = jobListingRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public JobResponse createJob(String employerEmail, JobRequest request) {
        User employer = findUser(employerEmail);

        JobListing job = new JobListing();
        job.setTitle(request.getTitle().trim());
        job.setDescription(request.getDescription().trim());
        job.setLocation(request.getLocation());
        job.setEmployer(employer);

        return new JobResponse(jobListingRepository.save(job));
    }

    @Transactional(readOnly = true)
    public List<JobResponse> getOpenJobs() {
               return jobListingRepository.findByStatusWithEmployer("OPEN")
                .stream()
                .map(JobResponse::new)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<JobResponse> getMyJobs(String employerEmail) {
        User employer = findUser(employerEmail);
        return jobListingRepository.findByEmployerId(employer.getId())
                .stream()
                .map(JobResponse::new)
                .toList();
    }

    @Transactional
    public JobResponse updateJob(String employerEmail, Long jobId, JobRequest request) {
        JobListing job = findOwnedJob(employerEmail, jobId);

        job.setTitle(request.getTitle().trim());
        job.setDescription(request.getDescription().trim());
        job.setLocation(request.getLocation());

        return new JobResponse(jobListingRepository.save(job));
    }

    @Transactional
    public JobResponse closeJob(String employerEmail, Long jobId) {
        JobListing job = findOwnedJob(employerEmail, jobId);
        job.setStatus("CLOSED");
        return new JobResponse(jobListingRepository.save(job));
    }

    private User findUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
    }

    // Ownership check: the job must exist AND belong to this employer
    private JobListing findOwnedJob(String employerEmail, Long jobId) {
        JobListing job = jobListingRepository.findById(jobId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job not found"));

        if (!job.getEmployer().getEmail().equals(employerEmail)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only change your own jobs");
        }
        return job;
    }
}