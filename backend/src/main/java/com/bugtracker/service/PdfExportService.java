package com.bugtracker.service;

import com.bugtracker.entity.Bug;
import com.lowagie.text.*;
import com.lowagie.text.Font;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.util.List;

@Service
public class PdfExportService {

    public ByteArrayInputStream exportBugsToPdf(List<Bug> bugs) {
        Document document = new Document(PageSize.A4.rotate()); // Landscape mode for wider table
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        try {
            PdfWriter.getInstance(document, out);
            document.open();

            // Font styles
            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18, Color.DARK_GRAY);
            Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, Color.WHITE);
            Font bodyFont = FontFactory.getFont(FontFactory.HELVETICA, 9, Color.BLACK);

            // Document Title
            Paragraph title = new Paragraph("Bug Tracking System - Bugs Report", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            title.setSpacingAfter(20);
            document.add(title);

            // Create Table with 8 columns
            PdfPTable table = new PdfPTable(8);
            table.setWidthPercentage(100f);
            table.setWidths(new float[]{1.0f, 3.5f, 1.5f, 1.5f, 2.0f, 2.0f, 1.8f, 1.8f});
            table.setSpacingBefore(10);

            // Define Table Headers
            String[] headers = {"ID", "Title", "Priority", "Status", "Reporter", "Assignee", "Due Date", "Created Date"};
            for (String headerText : headers) {
                PdfPCell cell = new PdfPCell(new Phrase(headerText, headerFont));
                cell.setBackgroundColor(new Color(41, 128, 185)); // Sleek Blue
                cell.setPadding(6);
                cell.setHorizontalAlignment(Element.ALIGN_CENTER);
                table.addCell(cell);
            }

            // Populate Data
            for (Bug bug : bugs) {
                // ID
                PdfPCell idCell = new PdfPCell(new Phrase(String.valueOf(bug.getId()), bodyFont));
                idCell.setHorizontalAlignment(Element.ALIGN_CENTER);
                idCell.setPadding(5);
                table.addCell(idCell);

                // Title
                PdfPCell titleCell = new PdfPCell(new Phrase(bug.getTitle(), bodyFont));
                titleCell.setPadding(5);
                table.addCell(titleCell);

                // Priority
                PdfPCell prioCell = new PdfPCell(new Phrase(bug.getPriority().name(), bodyFont));
                prioCell.setHorizontalAlignment(Element.ALIGN_CENTER);
                prioCell.setPadding(5);
                table.addCell(prioCell);

                // Status
                PdfPCell statCell = new PdfPCell(new Phrase(bug.getStatus().name(), bodyFont));
                statCell.setHorizontalAlignment(Element.ALIGN_CENTER);
                statCell.setPadding(5);
                table.addCell(statCell);

                // Reporter
                String repName = bug.getReporter() != null ? bug.getReporter().getFullName() : "N/A";
                PdfPCell repCell = new PdfPCell(new Phrase(repName, bodyFont));
                repCell.setPadding(5);
                table.addCell(repCell);

                // Assignee
                String assName = bug.getAssignee() != null ? bug.getAssignee().getFullName() : "Unassigned";
                PdfPCell assCell = new PdfPCell(new Phrase(assName, bodyFont));
                assCell.setPadding(5);
                table.addCell(assCell);

                // Due Date
                String dueDateStr = bug.getDueDate() != null ? bug.getDueDate().toString() : "N/A";
                PdfPCell dueCell = new PdfPCell(new Phrase(dueDateStr, bodyFont));
                dueCell.setHorizontalAlignment(Element.ALIGN_CENTER);
                dueCell.setPadding(5);
                table.addCell(dueCell);

                // Created Date
                String createdDateStr = bug.getCreatedAt() != null ? bug.getCreatedAt().toString().substring(0, 10) : "N/A";
                PdfPCell dateCell = new PdfPCell(new Phrase(createdDateStr, bodyFont));
                dateCell.setHorizontalAlignment(Element.ALIGN_CENTER);
                dateCell.setPadding(5);
                table.addCell(dateCell);
            }

            document.add(table);
            document.close();

        } catch (DocumentException e) {
            e.printStackTrace();
        }

        return new ByteArrayInputStream(out.toByteArray());
    }
}
