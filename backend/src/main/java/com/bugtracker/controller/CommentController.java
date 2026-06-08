package com.bugtracker.controller;

import com.bugtracker.dto.CommentRequest;
import com.bugtracker.dto.MessageResponse;
import com.bugtracker.entity.Comment;
import com.bugtracker.entity.User;
import com.bugtracker.exception.ResourceNotFoundException;
import com.bugtracker.repository.UserRepository;
import com.bugtracker.security.services.UserDetailsImpl;
import com.bugtracker.service.CommentService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/comments")
public class CommentController {

    @Autowired
    private CommentService commentService;

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/bug/{bugId}")
    public ResponseEntity<Comment> addComment(@AuthenticationPrincipal UserDetailsImpl userDetails,
                                              @PathVariable Long bugId,
                                              @Valid @RequestBody CommentRequest commentRequest) {
        User user = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Comment comment = commentService.addComment(bugId, user, commentRequest);
        return ResponseEntity.ok(comment);
    }

    @GetMapping("/bug/{bugId}")
    public ResponseEntity<List<Comment>> getCommentsForBug(@PathVariable Long bugId) {
        return ResponseEntity.ok(commentService.getCommentsForBug(bugId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteComment(@AuthenticationPrincipal UserDetailsImpl userDetails,
                                           @PathVariable Long id) {
        User user = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        commentService.deleteComment(id, user);
        return ResponseEntity.ok(new MessageResponse("Comment deleted successfully"));
    }
}
