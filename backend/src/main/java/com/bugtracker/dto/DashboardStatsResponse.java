package com.bugtracker.dto;

import com.bugtracker.entity.AuditLog;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsResponse {
    private long totalBugs;
    private long openBugs;
    private long inProgressBugs;
    private long resolvedBugs;
    private long closedBugs;
    private Map<String, Long> statusDistribution;
    private Map<String, Long> priorityDistribution;
    private List<AuditLog> recentActivity;
}
