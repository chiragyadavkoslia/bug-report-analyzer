package com.bugtracker.service;

import com.bugtracker.entity.Bug;
import com.bugtracker.entity.EPriority;
import com.bugtracker.entity.EStatus;
import com.bugtracker.entity.User;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.ss.usermodel.WorkbookFactory;
import org.junit.jupiter.api.Test;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class ExcelExportServiceTest {

    private final ExcelExportService service = new ExcelExportService();

    @Test
    void exportBugsToExcel_returnsWorkbookWithExpectedRows() throws IOException {
        Bug bug = new Bug();
        bug.setId(7L);
        bug.setTitle("Login button not working");
        bug.setDescription("Clicking login does nothing");
        bug.setPriority(EPriority.HIGH);
        bug.setStatus(EStatus.OPEN);
        bug.setReporter(new User("reporter", "reporter@example.com", "pw", "Reporter One"));
        bug.setAssignee(new User("dev", "dev@example.com", "pw", "Developer One"));
        bug.setDueDate(LocalDate.of(2026, 6, 15));
        bug.setCreatedAt(LocalDateTime.of(2026, 6, 8, 10, 30));

        ByteArrayInputStream in = service.exportBugsToExcel(List.of(bug));

        assertNotNull(in);
        try (Workbook workbook = WorkbookFactory.create(in)) {
            assertEquals(1, workbook.getNumberOfSheets());
            assertEquals("Bugs Report", workbook.getSheetAt(0).getSheetName());
            assertEquals("Login button not working", workbook.getSheetAt(0).getRow(1).getCell(1).getStringCellValue());
            assertEquals("HIGH", workbook.getSheetAt(0).getRow(1).getCell(3).getStringCellValue());
            assertEquals("OPEN", workbook.getSheetAt(0).getRow(1).getCell(4).getStringCellValue());
            assertEquals("Reporter One", workbook.getSheetAt(0).getRow(1).getCell(5).getStringCellValue());
            assertEquals("Developer One", workbook.getSheetAt(0).getRow(1).getCell(6).getStringCellValue());
        }
    }

    @Test
    void exportBugsToExcel_handlesMissingReporterAssigneeAndDates() throws IOException {
        Bug bug = new Bug();
        bug.setId(99L);
        bug.setTitle("Missing metadata bug");
        bug.setPriority(EPriority.LOW);
        bug.setStatus(EStatus.CLOSED);

        ByteArrayInputStream in = service.exportBugsToExcel(List.of(bug));

        assertNotNull(in);
        try (Workbook workbook = WorkbookFactory.create(in)) {
            assertEquals("N/A", workbook.getSheetAt(0).getRow(1).getCell(5).getStringCellValue());
            assertEquals("Unassigned", workbook.getSheetAt(0).getRow(1).getCell(6).getStringCellValue());
            assertEquals("N/A", workbook.getSheetAt(0).getRow(1).getCell(7).getStringCellValue());
            assertEquals("N/A", workbook.getSheetAt(0).getRow(1).getCell(8).getStringCellValue());
        }
    }
}
