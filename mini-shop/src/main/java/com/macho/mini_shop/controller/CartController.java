package com.macho.mini_shop.controller;


import com.macho.mini_shop.dto.CartDto;
import com.macho.mini_shop.mapper.CartMapper;
import com.macho.mini_shop.model.Cart;
import com.macho.mini_shop.response.ApiResponse;
import com.macho.mini_shop.service.cart.ICartService;
import com.macho.mini_shop.user.IUserService;
import com.macho.mini_shop.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;


@RequiredArgsConstructor
@RestController
@RequestMapping("carts")
public class CartController {
    private final ICartService cartService;
    private final IUserService userService;
    private final CartMapper cartMapper;

    @PreAuthorize("hasAnyRole('ROLE_USER', 'ROLE_ADMIN')")
    @GetMapping("/my-cart")
    public ResponseEntity<ApiResponse> getCart(){
        User user = userService.getAuthenticatedUser();
        Cart cart = cartService.getCartByUserId(user.getId());
        CartDto cartDto = cartMapper.toCartDto(cart);
        return ResponseEntity.ok(new ApiResponse("Success", cartDto));

    }

    @PreAuthorize("hasAnyRole('ROLE_USER', 'ROLE_ADMIN')")
    @DeleteMapping("/clear")
    public ResponseEntity<ApiResponse> clearCart(){
        User user = userService.getAuthenticatedUser();
        Cart cart = cartService.getCartByUserId(user.getId());
        cartService.clearCart(cart.getId());
            return ResponseEntity.ok(new ApiResponse("Clear Cart Success", null));
    }

    @PreAuthorize("hasAnyRole('ROLE_USER', 'ROLE_ADMIN')")
    @GetMapping("/cart/total-price")
    public ResponseEntity<ApiResponse> getTotalAmount(){
        User user = userService.getAuthenticatedUser();
        Cart cart = cartService.getCartByUserId(user.getId());
        BigDecimal totalPrice = cartService.getTotalPrice(cart.getId());
        return ResponseEntity.ok(new ApiResponse("Total Price", totalPrice));
    }
}
