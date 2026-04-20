package com.macho.mini_shop.repository;

import com.macho.mini_shop.model.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByUserId(Long userId);
    List<Order> findAllByOrderByOrderDateDesc();

    @Query("SELECT SUM(o.totalPrice) FROM Order o WHERE o.orderStatus = 'COMPLETED' AND DATE(o.orderDate) = :date")
    BigDecimal sumTotalByDate(@Param("date") LocalDate date);

    // Sum for a specific month and year (Monthly)
    @Query("SELECT SUM(o.totalPrice) FROM Order o WHERE o.orderStatus = 'COMPLETED' AND MONTH(o.orderDate) = :month AND YEAR(o.orderDate) = :year")
    BigDecimal sumTotalByMonth(@Param("month") int month, @Param("year") int year);

    // Sum for a specific year (Yearly)
    @Query("SELECT SUM(o.totalPrice) FROM Order o WHERE o.orderStatus = 'COMPLETED' AND YEAR(o.orderDate) = :year")
    BigDecimal sumTotalByYear(@Param("year") int year);

    // Sum between two specific dates
    @Query("SELECT SUM(o.totalPrice) FROM Order o WHERE o.orderStatus = 'COMPLETED' AND o.orderDate BETWEEN :startDate AND :endDate")
    BigDecimal sumTotalBetweenDates(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);


}
