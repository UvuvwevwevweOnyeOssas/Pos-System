package com.macho.mini_shop.service.report;

import com.macho.mini_shop.model.Product;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public interface IReportService {
    Map<String, BigDecimal> getFullIncomeReport();
    BigDecimal getIncomeByDateRange(LocalDate start, LocalDate end);
    List<Map<String, Object>> getTopProductsReport(int limit);

}
