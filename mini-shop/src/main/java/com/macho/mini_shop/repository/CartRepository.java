package com.macho.mini_shop.repository;

import com.macho.mini_shop.model.Cart;
import com.macho.mini_shop.user.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CartRepository extends JpaRepository<Cart,Long> {

    List<Cart> user(User user);

    Cart findByUserId(Long userId);
}
