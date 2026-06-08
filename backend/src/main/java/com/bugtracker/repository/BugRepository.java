package com.bugtracker.repository;

import com.bugtracker.entity.Bug;
import com.bugtracker.entity.EStatus;
import com.bugtracker.entity.EPriority;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BugRepository extends JpaRepository<Bug, Long> {
    List<Bug> findByTitleContainingIgnoreCase(String title);
    List<Bug> findByStatus(EStatus status);
    List<Bug> findByPriority(EPriority priority);
    List<Bug> findByAssigneeId(Long assigneeId);
    List<Bug> findByReporterId(Long reporterId);

    long countByStatus(EStatus status);

    @Query("SELECT COUNT(b) FROM Bug b")
    long countTotalBugs();
}
