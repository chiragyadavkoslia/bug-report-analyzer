package com.bugtracker.service;

import com.bugtracker.dto.CommentRequest;
import com.bugtracker.entity.Bug;
import com.bugtracker.entity.Comment;
import com.bugtracker.entity.ERole;
import com.bugtracker.entity.User;
import com.bugtracker.exception.BadRequestException;
import com.bugtracker.exception.ResourceNotFoundException;
import com.bugtracker.repository.BugRepository;
import com.bugtracker.repository.CommentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CommentServiceImpl implements CommentService {

    @Autowired
    private CommentRepository commentRepository;

    @Autowired
    private BugRepository bugRepository;

    @Override
    @Transactional
    public Comment addComment(Long bugId, User user, CommentRequest commentRequest) {
        Bug bug = bugRepository.findById(bugId)
                .orElseThrow(() -> new ResourceNotFoundException("Bug not found with id: " + bugId));

        Comment comment = new Comment();
        comment.setBug(bug);
        comment.setUser(user);
        comment.setContent(commentRequest.getContent());

        return commentRepository.save(comment);
    }

    @Override
    public List<Comment> getCommentsForBug(Long bugId) {
        if (!bugRepository.existsById(bugId)) {
            throw new ResourceNotFoundException("Bug not found with id: " + bugId);
        }
        return commentRepository.findByBugIdOrderByCreatedAtDesc(bugId);
    }

    @Override
    @Transactional
    public void deleteComment(Long commentId, User user) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new ResourceNotFoundException("Comment not found with id: " + commentId));

        // Security check: Only the comment author or an ADMIN can delete a comment
        boolean isAdmin = user.getRoles().stream()
                .anyMatch(role -> role.getName() == ERole.ROLE_ADMIN);

        if (!comment.getUser().getId().equals(user.getId()) && !isAdmin) {
            throw new BadRequestException("You are not authorized to delete this comment!");
        }

        commentRepository.delete(comment);
    }
}
