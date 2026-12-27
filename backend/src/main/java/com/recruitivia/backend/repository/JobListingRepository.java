package com.recruitivia.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.recruitivia.backend.entity.JobListing;

public interface JobListingRepository extends JpaRepository<JobListing, Long> {

    List<JobListing> findByStatus(String status);

    List<JobListing> findByEmployerId(Long employerId);

    long countByStatus(String status);

    // Loads each job together with its employer in ONE query (fixes N+1)
    @Query("SELECT j FROM JobListing j JOIN FETCH j.employer WHERE j.status = :status")
    List<JobListing> findByStatusWithEmployer(@Param("status") String status);
}