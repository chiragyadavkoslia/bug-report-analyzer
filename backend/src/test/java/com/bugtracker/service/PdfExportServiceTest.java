package com.bugtracker.service;

import com.bugtracker.entity.Bug;
import com.bugtracker.entity.EPriority;
import com.bugtracker.entity.EStatus;
import com.bugtracker.entity.User;
import com.lowagie.text.pdf.PdfReader;
import org.junit.jupiter.api.Test;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class PdfExportServiceTest {

    private final PdfExportService service = new PdfExportService();

    @Test
    void exportBugsToPdf_generatesNonEmptyPdfBytes() throws IOException {
        Bug bug = new Bug();
        bug.setId(12L);
        bug.setTitle("PDF export bug");
        bug.setPriority(EPriority.MEDIUM);
        bug.setStatus(EStatus.IN_PROGRESS);
        bug.setReporter(new User("r1", "r1@example.com", "pw", "Reporter One"));
        bug.setAssignee(new User("a1", "a1@example.com", "pw", "Assignee One"));
        bug.setDueDate(LocalDate.of(2026, 6, 18));
        bug.setCreatedAt(LocalDateTime.of(2026, 6, 8, 9, 15));

        ByteArrayInputStream pdfStream = service.exportBugsToPdf(List.of(bug));

        assertNotNull(pdfStream);
        byte[] pdfBytes = pdfStream.readAllBytes();
        assertTrue(pdfBytes.length > 0);

        PdfReader reader = new PdfReader(pdfBytes);
        try {
            assertEquals(1, reader.getNumberOfPages());
        } finally {
            reader.close();
        }
    }

    @Test
    void exportBugsToPdf_handlesMissingOptionalFields() throws IOException {
        Bug bug = new Bug();
        bug.setId(13L);
        bug.setTitle("Missing fields bug");
        bug.setPriority(EPriority.CRITICAL);
        bug.setStatus(EStatus.RESOLVED);

        ByteArrayInputStream pdfStream = service.exportBugsToPdf(List.of(bug));

        assertNotNull(pdfStream);
        byte[] pdfBytes = pdfStream.readAllBytes();
        assertTrue(pdfBytes.length > 0);

        PdfReader reader = new PdfReader(pdfBytes);
        try {
            assertEquals(1, reader.getNumberOfPages());
        } finally {
            reader.close();
        }
    }
}
