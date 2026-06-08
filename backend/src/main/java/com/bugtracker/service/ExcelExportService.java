package com.bugtracker.service;

import com.bugtracker.entity.Bug;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;

@Service
public class ExcelExportService {

    public ByteArrayInputStream exportBugsToExcel(List<Bug> bugs) throws IOException {
        String[] columns = {"ID", "Title", "Description", "Priority", "Status", "Reporter", "Assignee", "Due Date", "Created Date"};

        try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet("Bugs Report");

            // Font for header
            Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerFont.setColor(IndexedColors.WHITE.getIndex());

            // Header Style
            CellStyle headerCellStyle = workbook.createCellStyle();
            headerCellStyle.setFont(headerFont);
            headerCellStyle.setFillForegroundColor(IndexedColors.BLUE_GREY.getIndex());
            headerCellStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
            headerCellStyle.setAlignment(HorizontalAlignment.CENTER);

            // Row for Header
            Row headerRow = sheet.createRow(0);

            // Header columns
            for (int i = 0; i < columns.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(columns[i]);
                cell.setCellStyle(headerCellStyle);
            }

            // Cell styling for dates/data
            CellStyle dateCellStyle = workbook.createCellStyle();
            CreationHelper createHelper = workbook.getCreationHelper();
            dateCellStyle.setDataFormat(createHelper.createDataFormat().getFormat("yyyy-mm-dd"));

            int rowIdx = 1;
            for (Bug bug : bugs) {
                Row row = sheet.createRow(rowIdx++);

                row.createCell(0).setCellValue(bug.getId());
                row.createCell(1).setCellValue(bug.getTitle());
                row.createCell(2).setCellValue(bug.getDescription());
                row.createCell(3).setCellValue(bug.getPriority().name());
                row.createCell(4).setCellValue(bug.getStatus().name());
                row.createCell(5).setCellValue(bug.getReporter() != null ? bug.getReporter().getFullName() : "N/A");
                row.createCell(6).setCellValue(bug.getAssignee() != null ? bug.getAssignee().getFullName() : "Unassigned");
                
                Cell dueDateCell = row.createCell(7);
                if (bug.getDueDate() != null) {
                    dueDateCell.setCellValue(bug.getDueDate().toString());
                } else {
                    dueDateCell.setCellValue("N/A");
                }

                Cell createdAtCell = row.createCell(8);
                if (bug.getCreatedAt() != null) {
                    createdAtCell.setCellValue(bug.getCreatedAt().toString().substring(0, 10));
                } else {
                    createdAtCell.setCellValue("N/A");
                }
            }

            // Auto-size columns
            for (int i = 0; i < columns.length; i++) {
                sheet.autoSizeColumn(i);
            }

            workbook.write(out);
            return new ByteArrayInputStream(out.toByteArray());
        }
    }
}
