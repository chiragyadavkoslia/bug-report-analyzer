package com.bugtracker.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.time.LocalDate;

@Data
public class BugRequest {
    @NotBlank
    private String title;

    private String description;

    @NotBlank
    private String priority; // LOW, MEDIUM, HIGH, CRITICAL

    @NotBlank
    private String status;   // OPEN, IN_PROGRESS, RESOLVED, CLOSED

    private Long assigneeId;

    private LocalDate dueDate;
}
