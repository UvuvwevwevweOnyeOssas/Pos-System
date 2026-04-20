package com.macho.mini_shop.controller;



import com.macho.mini_shop.model.Cart;
import com.macho.mini_shop.model.Product;
import com.macho.mini_shop.response.ApiResponse;
import com.macho.mini_shop.service.cart.ICartItemService;
import com.macho.mini_shop.service.cart.ICartService;
import com.macho.mini_shop.service.product.IProductService;
import com.macho.mini_shop.user.IUserService;
import com.macho.mini_shop.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;



@RequiredArgsConstructor
@RestController
@RequestMapping("cartItems")
public class CartItemController {

    private final ICartItemService cartItemService;
    private final ICartService cartService;
    private final IUserService userService;
    private final IProductService productService;

    @PreAuthorize("hasAnyRole('ROLE_USER', 'ROLE_ADMIN')")
    @PostMapping("/item/add")
    public ResponseEntity<ApiResponse> addItemToCart(@RequestParam Long productId,
                                                     @RequestParam Integer quantity) {

        User user= userService.getAuthenticatedUser();
        Cart cart =cartService.getCartByUserId(user.getId());

        cartItemService.addItemToCart(cart.getId(), productId, quantity);
        return ResponseEntity.ok(new ApiResponse("Add Item Success",null));

    }
    @PreAuthorize("hasAnyRole('ROLE_USER', 'ROLE_ADMIN')")
    @DeleteMapping("/item/{itemId}/remove")
    public ResponseEntity<ApiResponse> removeItemFromCart(@PathVariable Long itemId) {
        User user = userService.getAuthenticatedUser();
        Cart cart = cartService.getCartByUserId(user.getId());
        cartItemService.removeItemFromCart(cart.getId(), itemId);
        return ResponseEntity.ok(new ApiResponse("Remove Item Success",null));

    }

    @PreAuthorize("hasAnyRole('ROLE_USER', 'ROLE_ADMIN')")
    @PutMapping("/item/{itemId}/update")
    public ResponseEntity<ApiResponse> updateItemQuantity(@PathVariable Long itemId,
                                                          @RequestParam Integer quantity) {
        User user = userService.getAuthenticatedUser();
        Cart cart = cartService.getCartByUserId(user.getId());
        cartItemService.updateItemQuantity(cart.getId(), itemId, quantity);
        return ResponseEntity.ok(new ApiResponse("Update Item Quantity Success",null));

    }
    @PreAuthorize("hasAnyRole('ROLE_USER', 'ROLE_ADMIN')")
    @PostMapping("/scan-add")
    public ResponseEntity<ApiResponse> scanItem(@RequestParam String barcode) {

        User user = userService.getAuthenticatedUser();
        Product product = productService.getProductByBarcode(barcode);
        Cart cart = cartService.getCartByUserId(user.getId());
        cartItemService.addItemToCart(cart.getId(), product.getId(), 1);

        return ResponseEntity.ok(new ApiResponse("Added " + product.getName(), null));
    }
}
