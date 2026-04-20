package com.macho.mini_shop.mapper;

import com.macho.mini_shop.dto.OrderDto;
import com.macho.mini_shop.dto.OrderItemDto;
import com.macho.mini_shop.model.Order;
import com.macho.mini_shop.model.OrderItem;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface OrderMapper {
    @Mapping(source = "user.id", target = "userId")
    @Mapping(source = "totalPrice", target = "totalAmount")
    @Mapping(source = "orderItems", target = "items")
    @Mapping(source = "orderStatus", target = "status")
    OrderDto toOrderDto(Order order);

    @Mapping(source = "product.id", target = "productId")
    @Mapping(source = "product.name", target = "productName")
    OrderItemDto toOrderItemDto(OrderItem orderItem);
}
