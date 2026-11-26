package com.recruitivia.backend.service;

import java.util.List;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.recruitivia.backend.dto.ApplicationResponse;
import com.recruitivia.backend.entity.Application;
import com.recruitivia.backend.entity.JobListing;
import com.recruitivia.backend.entity.User;
import com.recruitivia.backend.repository.ApplicationRepository;
import com.recruitivia.backend.repository.JobListingRepository;
import com.recruitivia.backend.repository.UserRepository;

@Service
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final JobListingRepository jobListingRepository;
    private final UserRepository userRepository;

    public ApplicationService(ApplicationRepository applicationRepository,
                              JobListingRepository jobListingRepository,
                              UserRepository userRepository) {
        this.applicationRepository = applicationRepository;
        this.jobListingRepository = jobListingRepository;
        this.userRepository = userRepository;
    }

    // Applicant applies for an open job
    @Transactional
    public ApplicationResponse apply(String applicantEmail, Long jobId) {
        User applicant = userRepository.findByEmail(applicantEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));

        JobListing job = jobListingRepository.findById(jobId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job not found"));

        if (!"OPEN".equals(job.getStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This job is closed");
        }
        if (applicationRepository.existsByJobIdAndApplicantId(jobId, applicant.getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You already applied for this job");
        }

        Application application = new Application();
        application.setJob(job);
        application.setApplicant(applicant);

        try {
            return new ApplicationResponse(applicationRepository.saveAndFlush(application));
        } catch (DataIntegrityViolationException e) {
            // Safety net: the database unique rule caught a duplicate
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You already applied for this job");
        }
    }

    // Applicant sees their own applications
    @Transactional(readOnly = true)
    public List<ApplicationResponse> getMyApplications(String applicantEmail) {
        User applicant = userRepository.findByEmail(applicantEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));

        return applicationRepository.findByApplicantId(applicant.getId())
                .stream()
                .map(ApplicationResponse::new)
                .toList();
    }

    // Employer sees everyone who applied to one of THEIR jobs
    @Transactional(readOnly = true)
    public List<ApplicationResponse> getApplicationsForJob(String employerEmail, Long jobId) {
        JobListing job = jobListingRepository.findById(jobId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job not found"));

        checkOwner(job, employerEmail);

        return applicationRepository.findByJobId(jobId)
                .stream()
                .map(ApplicationResponse::new)
                .toList();
    }

    // Employer shortlists or rejects an applicant of THEIR job
    @Transactional
    public ApplicationResponse updateStatus(String employerEmail, Long applicationId, String status) {
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Application not found"));

        checkOwner(application.getJob(), employerEmail);

        application.setStatus(status);
        return new ApplicationResponse(applicationRepository.save(application));
    }

    // Ownership check: the job must belong to this employer
    private void checkOwner(JobListing job, String employerEmail) {
        if (!job.getEmployer().getEmail().equals(employerEmail)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This is not your job");
        }
    }
}