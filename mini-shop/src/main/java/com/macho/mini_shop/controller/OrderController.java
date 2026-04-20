package com.macho.mini_shop.controller;

import com.macho.mini_shop.dto.OrderDto;
import com.macho.mini_shop.expection.ResourceNotFoundException;
import com.macho.mini_shop.model.Order;
import com.macho.mini_shop.response.ApiResponse;
import com.macho.mini_shop.service.order.IOrderService;
import com.macho.mini_shop.user.IUserService;
import com.macho.mini_shop.user.User;
import com.macho.mini_shop.user.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("orders")
public class OrderController {
    private final IOrderService orderService;
    private final IUserService userService;

    @PreAuthorize("hasAnyRole('ROLE_USER', 'ROLE_ADMIN')")
    @PostMapping("/order")
    public ResponseEntity<ApiResponse> createOrder() {
        User user = userService.getAuthenticatedUser();
        Order order = orderService.placeOrder(user.getId());
        OrderDto orderDto = orderService.convertToDto(order);
        return ResponseEntity.ok(new ApiResponse("Order created", orderDto));
    }
    @PreAuthorize("hasRole('ROLE_ADMIN')")
    @GetMapping("/{orderId}/order")
    public ResponseEntity<ApiResponse> getOrderById(@PathVariable Long orderId) {
        OrderDto order = orderService.getOrder(orderId);
        return ResponseEntity.ok(new ApiResponse("Order found", order));
    }
    @PreAuthorize("hasAnyRole('ROLE_USER', 'ROLE_ADMIN')")
    @GetMapping("/user/order")
    public ResponseEntity<ApiResponse> getUserOrders() {
        User user = userService.getAuthenticatedUser();
        List<OrderDto> orders = orderService.getUserOrders(user.getId());
        return ResponseEntity.ok(new ApiResponse("User Orders found", orders));
    }

    @PreAuthorize("hasAnyRole('ROLE_USER', 'ROLE_ADMIN')")
    @GetMapping("/all-orders")
    public ResponseEntity<ApiResponse> getAllOrders() {
        List<OrderDto> orders = orderService.getAllOrders(); // You'll need to add this method to Service
        return ResponseEntity.ok(new ApiResponse("All Orders Retrieved", orders));
    }



}
