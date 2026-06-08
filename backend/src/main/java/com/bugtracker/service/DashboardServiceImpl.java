package com.bugtracker.service;

import com.bugtracker.dto.DashboardStatsResponse;
import com.bugtracker.entity.AuditLog;
import com.bugtracker.entity.EPriority;
import com.bugtracker.entity.EStatus;
import com.bugtracker.repository.AuditLogRepository;
import com.bugtracker.repository.BugRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class DashboardServiceImpl implements DashboardService {

    @Autowired
    private BugRepository bugRepository;

    @Autowired
    private AuditLogRepository auditLogRepository;

    @Override
    public DashboardStatsResponse getDashboardStats() {
        long totalBugs = bugRepository.countTotalBugs();
        long openBugs = bugRepository.countByStatus(EStatus.OPEN);
        long inProgressBugs = bugRepository.countByStatus(EStatus.IN_PROGRESS);
        long resolvedBugs = bugRepository.countByStatus(EStatus.RESOLVED);
        long closedBugs = bugRepository.countByStatus(EStatus.CLOSED);

        // Status Distribution
        Map<String, Long> statusDistribution = new HashMap<>();
        statusDistribution.put("OPEN", openBugs);
        statusDistribution.put("IN_PROGRESS", inProgressBugs);
        statusDistribution.put("RESOLVED", resolvedBugs);
        statusDistribution.put("CLOSED", closedBugs);

        // Priority Distribution
        Map<String, Long> priorityDistribution = new HashMap<>();
        priorityDistribution.put("LOW", bugRepository.findAll().stream().filter(b -> b.getPriority() == EPriority.LOW).count());
        priorityDistribution.put("MEDIUM", bugRepository.findAll().stream().filter(b -> b.getPriority() == EPriority.MEDIUM).count());
        priorityDistribution.put("HIGH", bugRepository.findAll().stream().filter(b -> b.getPriority() == EPriority.HIGH).count());
        priorityDistribution.put("CRITICAL", bugRepository.findAll().stream().filter(b -> b.getPriority() == EPriority.CRITICAL).count());

        // Recent Activity (Top 10 logs)
        List<AuditLog> recentActivity = auditLogRepository.findRecentActivity(PageRequest.of(0, 10));

        return new DashboardStatsResponse(
                totalBugs,
                openBugs,
                inProgressBugs,
                resolvedBugs,
                closedBugs,
                statusDistribution,
                priorityDistribution,
                recentActivity
        );
    }
}
