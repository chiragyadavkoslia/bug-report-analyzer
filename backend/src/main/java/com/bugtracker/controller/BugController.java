package com.bugtracker.controller;

import com.bugtracker.dto.BugRequest;
import com.bugtracker.dto.MessageResponse;
import com.bugtracker.entity.Bug;
import com.bugtracker.entity.User;
import com.bugtracker.exception.BadRequestException;
import com.bugtracker.exception.ResourceNotFoundException;
import com.bugtracker.repository.UserRepository;
import com.bugtracker.security.services.UserDetailsImpl;
import com.bugtracker.service.BugService;
import com.bugtracker.service.ExcelExportService;
import com.bugtracker.service.PdfExportService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.InputStreamResource;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;

import com.bugtracker.entity.AuditLog;
import com.bugtracker.repository.AuditLogRepository;

@RestController
@RequestMapping("/api/bugs")
public class BugController {

    @Autowired
    private BugService bugService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ExcelExportService excelExportService;

    @Autowired
    private PdfExportService pdfExportService;

    @Autowired
    private AuditLogRepository auditLogRepository;

    @Value("${app.upload.dir}")
    private String uploadDir;

    @PostMapping
    public ResponseEntity<Bug> createBug(@AuthenticationPrincipal UserDetailsImpl userDetails,
                                         @Valid @RequestBody BugRequest bugRequest) {
        User reporter = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Reporter not found"));
        Bug bug = bugService.createBug(bugRequest, reporter);
        return ResponseEntity.ok(bug);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Bug> updateBug(@AuthenticationPrincipal UserDetailsImpl userDetails,
                                         @PathVariable Long id,
                                         @Valid @RequestBody BugRequest bugRequest) {
        User user = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Bug updatedBug = bugService.updateBug(id, bugRequest, user);
        return ResponseEntity.ok(updatedBug);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Bug> getBugById(@PathVariable Long id) {
        return ResponseEntity.ok(bugService.getBugById(id));
    }

    @GetMapping("/{id}/activity")
    public ResponseEntity<List<AuditLog>> getBugActivity(@PathVariable Long id) {
        return ResponseEntity.ok(auditLogRepository.findByBugIdOrderByCreatedAtDesc(id));
    }

    @GetMapping
    public ResponseEntity<List<Bug>> searchAndFilterBugs(
            @RequestParam(required = false) String title,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String priority,
            @RequestParam(required = false) Long assigneeId,
            @RequestParam(required = false) String sortBy) {
        List<Bug> bugs = bugService.searchAndFilterBugs(title, status, priority, assigneeId, sortBy);
        return ResponseEntity.ok(bugs);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteBug(@AuthenticationPrincipal UserDetailsImpl userDetails,
                                       @PathVariable Long id) {
        User user = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        bugService.deleteBug(id, user);
        return ResponseEntity.ok(new MessageResponse("Bug deleted successfully"));
    }

    @PutMapping("/{id}/assign")
    public ResponseEntity<Bug> assignBug(@AuthenticationPrincipal UserDetailsImpl userDetails,
                                         @PathVariable Long id,
                                         @RequestParam(required = false) Long assigneeId) {
        User currentUser = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Bug updatedBug = bugService.assignBug(id, assigneeId, currentUser);
        return ResponseEntity.ok(updatedBug);
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Bug> changeStatus(@AuthenticationPrincipal UserDetailsImpl userDetails,
                                            @PathVariable Long id,
                                            @RequestParam String status) {
        User currentUser = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Bug updatedBug = bugService.changeStatus(id, status, currentUser);
        return ResponseEntity.ok(updatedBug);
    }

    @PostMapping("/{id}/attachment")
    public ResponseEntity<Bug> uploadAttachment(@AuthenticationPrincipal UserDetailsImpl userDetails,
                                                @PathVariable Long id,
                                                @RequestParam("file") MultipartFile file) throws IOException {
        User currentUser = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (file.isEmpty()) {
            throw new BadRequestException("File is empty");
        }

        // Create upload directory if not exists
        File directory = new File(uploadDir);
        if (!directory.exists()) {
            directory.mkdirs();
        }

        String originalFilename = file.getOriginalFilename();
        String fileExtension = originalFilename != null ? originalFilename.substring(originalFilename.lastIndexOf(".")) : ".png";
        String uniqueFilename = UUID.randomUUID().toString() + fileExtension;
        Path targetPath = Paths.get(uploadDir).resolve(uniqueFilename);

        Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

        // Save internal API path for download
        String attachmentUrl = "/api/bugs/attachments/" + uniqueFilename;
        Bug updatedBug = bugService.uploadAttachment(id, attachmentUrl, currentUser);

        return ResponseEntity.ok(updatedBug);
    }

    @GetMapping("/attachments/{filename:.+}")
    public ResponseEntity<Resource> serveFile(@PathVariable String filename) {
        try {
            Path file = Paths.get(uploadDir).resolve(filename);
            Resource resource = new UrlResource(file.toUri());

            if (resource.exists() || resource.isReadable()) {
                String contentType = Files.probeContentType(file);
                if (contentType == null) {
                    contentType = "application/octet-stream";
                }
                return ResponseEntity.ok()
                        .contentType(MediaType.parseMediaType(contentType))
                        .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + resource.getFilename() + "\"")
                        .body(resource);
            } else {
                throw new ResourceNotFoundException("File not found: " + filename);
            }
        } catch (MalformedURLException e) {
            throw new BadRequestException("Error: " + e.getMessage());
        } catch (IOException e) {
            throw new BadRequestException("Could not read file details: " + e.getMessage());
        }
    }

    @GetMapping("/export/excel")
    public ResponseEntity<InputStreamResource> exportToExcel() throws IOException {
        List<Bug> bugs = bugService.getAllBugs();
        ByteArrayInputStream in = excelExportService.exportBugsToExcel(bugs);
        
        HttpHeaders headers = new HttpHeaders();
        headers.add("Content-Disposition", "attachment; filename=bugs_report.xlsx");

        return ResponseEntity.ok()
                .headers(headers)
                .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(new InputStreamResource(in));
    }

    @GetMapping("/export/pdf")
    public ResponseEntity<InputStreamResource> exportToPdf() {
        List<Bug> bugs = bugService.getAllBugs();
        ByteArrayInputStream in = pdfExportService.exportBugsToPdf(bugs);

        HttpHeaders headers = new HttpHeaders();
        headers.add("Content-Disposition", "attachment; filename=bugs_report.pdf");

        return ResponseEntity.ok()
                .headers(headers)
                .contentType(MediaType.APPLICATION_PDF)
                .body(new InputStreamResource(in));
    }
}
