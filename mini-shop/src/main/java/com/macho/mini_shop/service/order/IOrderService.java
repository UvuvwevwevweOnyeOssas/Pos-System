package com.macho.mini_shop.service.order;

import com.macho.mini_shop.dto.OrderDto;
import com.macho.mini_shop.model.Order;

import java.util.List;

public interface IOrderService {
    Order placeOrder(Long userId);
    OrderDto getOrder(Long orderId);

    List<OrderDto> getUserOrders(Long userId);
    OrderDto convertToDto(Order order);
    List<OrderDto> getAllOrders();
}
