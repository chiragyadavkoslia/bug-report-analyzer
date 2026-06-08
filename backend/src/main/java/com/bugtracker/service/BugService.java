package com.bugtracker.service;

import com.bugtracker.dto.BugRequest;
import com.bugtracker.entity.Bug;
import com.bugtracker.entity.User;

import java.util.List;

public interface BugService {
    Bug createBug(BugRequest bugRequest, User reporter);
    Bug updateBug(Long bugId, BugRequest bugRequest, User user);
    Bug getBugById(Long bugId);
    List<Bug> getAllBugs();
    List<Bug> searchAndFilterBugs(String title, String status, String priority, Long assigneeId, String sortBy);
    void deleteBug(Long bugId, User user);
    Bug assignBug(Long bugId, Long assigneeId, User currentUser);
    Bug changeStatus(Long bugId, String status, User currentUser);
    Bug uploadAttachment(Long bugId, String filePath, User currentUser);
}
