package com.macho.mini_shop.controller;

import com.macho.mini_shop.response.ApiResponse;
import com.macho.mini_shop.service.report.IReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("reports")
@RequiredArgsConstructor
public class ReportController {
    private final IReportService reportService; // Injecting the Interface

    @PreAuthorize("hasRole('ROLE_ADMIN')")
    @GetMapping("/income")
    public ResponseEntity<ApiResponse> getIncomeReport() {
        return ResponseEntity.ok(new ApiResponse("General Income Report", reportService.getFullIncomeReport()));
    }

    @PreAuthorize("hasRole('ROLE_ADMIN')")
    @GetMapping("/income/range")
    public ResponseEntity<ApiResponse> getIncomeByRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {

        BigDecimal total = reportService.getIncomeByDateRange(start, end);
        return ResponseEntity.ok(new ApiResponse("Income for selected range", total));
    }
    @PreAuthorize("hasAnyRole('ROLE_USER', 'ROLE_ADMIN')")
    @GetMapping("/top-products")
    public ResponseEntity<ApiResponse> getTopProducts(
            @RequestParam(defaultValue = "5") int limit) {

        List<Map<String, Object>> report = reportService.getTopProductsReport(limit);
        return ResponseEntity.ok(new ApiResponse("Top " + limit + " Products Retrieved", report));
    }
}
