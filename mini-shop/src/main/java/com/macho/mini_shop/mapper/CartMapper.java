package com.macho.mini_shop.mapper;

import com.macho.mini_shop.dto.CartDto;
import com.macho.mini_shop.dto.CartItemDto;
import com.macho.mini_shop.model.Cart;
import com.macho.mini_shop.model.CartItem;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface CartMapper {

    CartDto toCartDto(Cart cart);

    // MapStruct will automatically use this to convert items inside the list
    CartItemDto toCartItemDto(CartItem cartItem);
}
