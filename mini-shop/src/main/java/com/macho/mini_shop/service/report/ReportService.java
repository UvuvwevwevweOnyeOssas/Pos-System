package com.macho.mini_shop.service.report;

import com.macho.mini_shop.repository.OrderItemRepository;
import com.macho.mini_shop.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ReportService implements IReportService {
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;

    @Override
    public Map<String, BigDecimal> getFullIncomeReport() {
        LocalDate now = LocalDate.now();
        Map<String, BigDecimal> report = new HashMap<>();

        report.put("dailyIncome", getSafeValue(orderRepository.sumTotalByDate(now)));
        report.put("monthlyIncome", getSafeValue(orderRepository.sumTotalByMonth(now.getMonthValue(), now.getYear())));
        report.put("yearlyIncome", getSafeValue(orderRepository.sumTotalByYear(now.getYear())));

        return report;
    }

    @Override
    public BigDecimal getIncomeByDateRange(LocalDate start, LocalDate end) {
        // We convert LocalDate to LocalDateTime to cover the full start day and full end day
        LocalDateTime startDateTime = start.atStartOfDay();
        LocalDateTime endDateTime = end.atTime(LocalTime.MAX);

        return getSafeValue(orderRepository.sumTotalBetweenDates(startDateTime, endDateTime));
    }

    // Helper method to prevent NullPointerExceptions if no sales exist
    private BigDecimal getSafeValue(BigDecimal value) {
        return value != null ? value : BigDecimal.ZERO;
    }

    @Override
    public List<Map<String, Object>> getTopProductsReport(int limit) {
        List<Object[]> results = orderItemRepository.getTopSellingProducts(limit);
        List<Map<String, Object>> topProducts = new ArrayList<>();

        for (Object[] result : results) {
            Map<String, Object> map = new HashMap<>();
            map.put("name", result[0]);
            map.put("totalSold", result[1]);
            Object revenue = (result.length > 2) ? result[2] : 0;
            map.put("totalRevenue", revenue);
            topProducts.add(map);
        }
        return topProducts;
    }


}
