package com.bugtracker.service;

import com.bugtracker.dto.CommentRequest;
import com.bugtracker.entity.Comment;
import com.bugtracker.entity.User;

import java.util.List;

public interface CommentService {
    Comment addComment(Long bugId, User user, CommentRequest commentRequest);
    List<Comment> getCommentsForBug(Long bugId);
    void deleteComment(Long commentId, User user);
}
