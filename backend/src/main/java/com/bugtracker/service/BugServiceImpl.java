package com.bugtracker.service;

import com.bugtracker.dto.BugRequest;
import com.bugtracker.entity.*;
import com.bugtracker.exception.BadRequestException;
import com.bugtracker.exception.ResourceNotFoundException;
import com.bugtracker.repository.AuditLogRepository;
import com.bugtracker.repository.BugRepository;
import com.bugtracker.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Service
public class BugServiceImpl implements BugService {

    @Autowired
    private BugRepository bugRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private AuditLogRepository auditLogRepository;

    @Override
    @Transactional
    public Bug createBug(BugRequest bugRequest, User reporter) {
        Bug bug = new Bug();
        bug.setTitle(bugRequest.getTitle());
        bug.setDescription(bugRequest.getDescription());
        bug.setPriority(EPriority.valueOf(bugRequest.getPriority().toUpperCase()));
        bug.setStatus(EStatus.valueOf(bugRequest.getStatus().toUpperCase()));
        bug.setReporter(reporter);
        bug.setDueDate(bugRequest.getDueDate());

        if (bugRequest.getAssigneeId() != null) {
            User assignee = userRepository.findById(bugRequest.getAssigneeId())
                    .orElseThrow(() -> new ResourceNotFoundException("Assignee not found with id: " + bugRequest.getAssigneeId()));
            bug.setAssignee(assignee);
        }

        Bug savedBug = bugRepository.save(bug);

        // Record Audit
        logAudit(savedBug, reporter, "Bug created");

        // Send notification if assignee is set
        if (savedBug.getAssignee() != null) {
            notificationService.sendNotification(savedBug.getAssignee(), 
                    "You have been assigned to bug: " + savedBug.getTitle() + " (ID: " + savedBug.getId() + ")");
        }

        return savedBug;
    }

    @Override
    @Transactional
    public Bug updateBug(Long bugId, BugRequest bugRequest, User user) {
        Bug bug = bugRepository.findById(bugId)
                .orElseThrow(() -> new ResourceNotFoundException("Bug not found with id: " + bugId));

        StringBuilder auditMsg = new StringBuilder("Bug details updated: ");
        boolean isChanged = false;

        if (!bug.getTitle().equals(bugRequest.getTitle())) {
            auditMsg.append("Title changed. ");
            bug.setTitle(bugRequest.getTitle());
            isChanged = true;
        }

        EPriority newPriority = EPriority.valueOf(bugRequest.getPriority().toUpperCase());
        if (bug.getPriority() != newPriority) {
            auditMsg.append("Priority changed from ").append(bug.getPriority()).append(" to ").append(newPriority).append(". ");
            bug.setPriority(newPriority);
            isChanged = true;
        }

        EStatus newStatus = EStatus.valueOf(bugRequest.getStatus().toUpperCase());
        if (bug.getStatus() != newStatus) {
            auditMsg.append("Status changed from ").append(bug.getStatus()).append(" to ").append(newStatus).append(". ");
            
            // Notify reporter of status change
            if (bug.getReporter() != null) {
                notificationService.sendNotification(bug.getReporter(), 
                        "The status of bug '" + bug.getTitle() + "' was updated to " + newStatus);
            }
            bug.setStatus(newStatus);
            isChanged = true;
        }

        Long oldAssigneeId = bug.getAssignee() != null ? bug.getAssignee().getId() : null;
        if (bugRequest.getAssigneeId() != null) {
            if (oldAssigneeId == null || !oldAssigneeId.equals(bugRequest.getAssigneeId())) {
                User newAssignee = userRepository.findById(bugRequest.getAssigneeId())
                        .orElseThrow(() -> new ResourceNotFoundException("Assignee not found with id: " + bugRequest.getAssigneeId()));
                bug.setAssignee(newAssignee);
                auditMsg.append("Assignee set to ").append(newAssignee.getFullName()).append(". ");
                
                // Notify new assignee
                notificationService.sendNotification(newAssignee, 
                        "You have been assigned to bug: " + bug.getTitle());
                isChanged = true;
            }
        } else if (oldAssigneeId != null) {
            bug.setAssignee(null);
            auditMsg.append("Assignee cleared. ");
            isChanged = true;
        }

        if (bugRequest.getDueDate() != null && !bugRequest.getDueDate().equals(bug.getDueDate())) {
            bug.setDueDate(bugRequest.getDueDate());
            isChanged = true;
        }

        if (bugRequest.getDescription() != null && !bugRequest.getDescription().equals(bug.getDescription())) {
            bug.setDescription(bugRequest.getDescription());
            isChanged = true;
        }

        Bug updatedBug = bugRepository.save(bug);
        if (isChanged) {
            logAudit(updatedBug, user, auditMsg.toString().trim());
        }

        return updatedBug;
    }

    @Override
    public Bug getBugById(Long bugId) {
        return bugRepository.findById(bugId)
                .orElseThrow(() -> new ResourceNotFoundException("Bug not found with id: " + bugId));
    }

    @Override
    public List<Bug> getAllBugs() {
        return bugRepository.findAll();
    }

    @Override
    public List<Bug> searchAndFilterBugs(String title, String status, String priority, Long assigneeId, String sortBy) {
        Stream<Bug> stream = bugRepository.findAll().stream();

        // 1. Filter by Title
        if (title != null && !title.trim().isEmpty()) {
            stream = stream.filter(b -> b.getTitle().toLowerCase().contains(title.toLowerCase()));
        }

        // 2. Filter by Status
        if (status != null && !status.trim().isEmpty() && !status.equalsIgnoreCase("all")) {
            try {
                EStatus estatus = EStatus.valueOf(status.toUpperCase());
                stream = stream.filter(b -> b.getStatus() == estatus);
            } catch (IllegalArgumentException e) {
                throw new BadRequestException("Invalid status filter: " + status);
            }
        }

        // 3. Filter by Priority
        if (priority != null && !priority.trim().isEmpty() && !priority.equalsIgnoreCase("all")) {
            try {
                EPriority epriority = EPriority.valueOf(priority.toUpperCase());
                stream = stream.filter(b -> b.getPriority() == epriority);
            } catch (IllegalArgumentException e) {
                throw new BadRequestException("Invalid priority filter: " + priority);
            }
        }

        // 4. Filter by Assignee
        if (assigneeId != null) {
            stream = stream.filter(b -> b.getAssignee() != null && b.getAssignee().getId().equals(assigneeId));
        }

        // Convert stream to list
        List<Bug> list = stream.collect(Collectors.toList());

        // 5. Sort by Date
        if (sortBy != null && !sortBy.trim().isEmpty()) {
            if (sortBy.equalsIgnoreCase("createdDateDesc")) {
                list.sort(Comparator.comparing(Bug::getCreatedAt).reversed());
            } else if (sortBy.equalsIgnoreCase("createdDateAsc")) {
                list.sort(Comparator.comparing(Bug::getCreatedAt));
            } else if (sortBy.equalsIgnoreCase("dueDateAsc")) {
                list.sort((b1, b2) -> {
                    if (b1.getDueDate() == null && b2.getDueDate() == null) return 0;
                    if (b1.getDueDate() == null) return 1;
                    if (b2.getDueDate() == null) return -1;
                    return b1.getDueDate().compareTo(b2.getDueDate());
                });
            } else {
                // Default: sorting by updated date descending
                list.sort(Comparator.comparing(Bug::getUpdatedAt).reversed());
            }
        } else {
            list.sort(Comparator.comparing(Bug::getUpdatedAt).reversed());
        }

        return list;
    }

    @Override
    @Transactional
    public void deleteBug(Long bugId, User user) {
        Bug bug = bugRepository.findById(bugId)
                .orElseThrow(() -> new ResourceNotFoundException("Bug not found with id: " + bugId));

        // Security check: Only Admin or Tester or the reporter can delete
        boolean isAuthorized = user.getRoles().stream().anyMatch(role -> 
                role.getName() == ERole.ROLE_ADMIN || role.getName() == ERole.ROLE_TESTER);
        
        if (!isAuthorized && !bug.getReporter().getId().equals(user.getId())) {
            throw new BadRequestException("You are not authorized to delete this bug!");
        }

        bugRepository.delete(bug);
    }

    @Override
    @Transactional
    public Bug assignBug(Long bugId, Long assigneeId, User currentUser) {
        Bug bug = bugRepository.findById(bugId)
                .orElseThrow(() -> new ResourceNotFoundException("Bug not found with id: " + bugId));

        User assignee = null;
        String actionMsg;
        if (assigneeId != null) {
            assignee = userRepository.findById(assigneeId)
                    .orElseThrow(() -> new ResourceNotFoundException("Assignee not found with id: " + assigneeId));
            actionMsg = "Assigned bug to " + assignee.getFullName();
        } else {
            actionMsg = "Removed assignee from bug";
        }

        bug.setAssignee(assignee);
        Bug updatedBug = bugRepository.save(bug);

        // Record Audit
        logAudit(updatedBug, currentUser, actionMsg);

        // Notify assignee
        if (assignee != null) {
            notificationService.sendNotification(assignee, 
                    "You have been assigned to bug: " + bug.getTitle());
        }

        return updatedBug;
    }

    @Override
    @Transactional
    public Bug changeStatus(Long bugId, String status, User currentUser) {
        Bug bug = bugRepository.findById(bugId)
                .orElseThrow(() -> new ResourceNotFoundException("Bug not found with id: " + bugId));

        EStatus oldStatus = bug.getStatus();
        EStatus newStatus = EStatus.valueOf(status.toUpperCase());
        bug.setStatus(newStatus);

        Bug updatedBug = bugRepository.save(bug);

        // Record Audit
        logAudit(updatedBug, currentUser, "Status changed from " + oldStatus + " to " + newStatus);

        // Notify reporter
        if (updatedBug.getReporter() != null) {
            notificationService.sendNotification(updatedBug.getReporter(), 
                    "The status of bug '" + bug.getTitle() + "' was updated to " + newStatus);
        }

        return updatedBug;
    }

    @Override
    @Transactional
    public Bug uploadAttachment(Long bugId, String filePath, User currentUser) {
        Bug bug = bugRepository.findById(bugId)
                .orElseThrow(() -> new ResourceNotFoundException("Bug not found with id: " + bugId));

        bug.setAttachmentPath(filePath);
        Bug updatedBug = bugRepository.save(bug);

        // Record Audit
        logAudit(updatedBug, currentUser, "Attachment uploaded: " + filePath.substring(filePath.lastIndexOf("/") + 1));

        return updatedBug;
    }

    private void logAudit(Bug bug, User user, String action) {
        AuditLog log = new AuditLog();
        log.setBug(bug);
        log.setUser(user);
        log.setAction(action);
        auditLogRepository.save(log);
    }
}
