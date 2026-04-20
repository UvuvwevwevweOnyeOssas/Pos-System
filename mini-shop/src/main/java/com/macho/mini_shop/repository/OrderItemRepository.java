package com.macho.mini_shop.repository;

import com.macho.mini_shop.model.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {

    @Query(value = "SELECT p.name as name, " +
            "SUM(oi.quantity) as totalSold, " +
            "SUM(oi.quantity * oi.price) as totalRevenue " + // <--- Add this!
            "FROM order_items oi " +
            "JOIN product p ON oi.product_id = p.id " +
            "GROUP BY p.id, p.name " +
            "ORDER BY totalSold DESC LIMIT ?", nativeQuery = true)
    List<Object[]> getTopSellingProducts(int limit);
}
