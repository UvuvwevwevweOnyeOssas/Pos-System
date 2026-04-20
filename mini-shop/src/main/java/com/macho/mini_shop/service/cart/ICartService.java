package com.macho.mini_shop.service.cart;

import com.macho.mini_shop.model.Cart;

import java.math.BigDecimal;

public interface ICartService {

    Cart getCart(Long id);
    void clearCart(Long id);
    BigDecimal getTotalPrice(Long id);

   // Long initializeNewCart();

    Cart getCartByUserId(Long userId);
}
