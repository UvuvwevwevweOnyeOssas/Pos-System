package com.macho.mini_shop.service.order;

import com.macho.mini_shop.dto.OrderDto;
import com.macho.mini_shop.dto.ProductDto;
import com.macho.mini_shop.enums.OrderStatus;
import com.macho.mini_shop.expection.ResourceNotFoundException;
import com.macho.mini_shop.expection.UnauthorizedException;
import com.macho.mini_shop.mapper.OrderMapper;
import com.macho.mini_shop.model.Cart;
import com.macho.mini_shop.model.Order;
import com.macho.mini_shop.model.OrderItem;
import com.macho.mini_shop.model.Product;
import com.macho.mini_shop.repository.OrderRepository;
import com.macho.mini_shop.repository.ProductRepository;
import com.macho.mini_shop.service.cart.CartService;
import com.macho.mini_shop.user.User;
import com.macho.mini_shop.user.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;



@Service
@RequiredArgsConstructor
public class OrderService implements IOrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final CartService cartService;
    private final OrderMapper orderMapper;
    private final UserService userService;

    @Transactional
    @Override
    public Order placeOrder(Long userId) {
        Cart cart = cartService.getCartByUserId(userId);
        if (cart.getItems() == null ||cart.getItems().isEmpty()) {
            throw new IllegalStateException("Cannot place order with an empty cart");
        }
        Order order= createOrder(cart);
        List<OrderItem> orderItemList = createOrderItems(order, cart);
        order.setOrderItems(new HashSet<>(orderItemList));
        order.setTotalPrice(calculateTotalAmount(orderItemList));
        Order savedOrder = orderRepository.save(order);
        cartService.clearCart(cart.getId());
        return savedOrder;
    }

    private Order createOrder(Cart cart) {
       Order order = new Order();
       order.setUser(cart.getUser());
       order.setOrderStatus(OrderStatus.COMPLETED);
       order.setOrderDate(LocalDateTime.now());
       return order;
    }

    private List<OrderItem> createOrderItems(Order order, Cart cart) {
        return cart.getItems().stream().map(cartItem ->  {
            Product product = cartItem.getProduct();
            if (product.getInventory() < cartItem.getQuantity()) {
                throw new ResourceNotFoundException("Sorry, only " + product.getInventory() +
                        " units of " + product.getName() + " available in stock.");
            }
            product.setInventory(product.getInventory() - cartItem.getQuantity());
            productRepository.save(product);
            return new OrderItem(
                    order,
                    product,
                    cartItem.getQuantity(),
                    cartItem.getUnitPrice()
            );
        }).toList();
    }





    private BigDecimal calculateTotalAmount(List<OrderItem> orderItemList) {

        return orderItemList
                .stream()
                .map(item->item.getPrice()
                        .multiply(new BigDecimal(item.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

    }
    @Transactional(readOnly = true)
    @Override
    public OrderDto getOrder(Long orderId) {
        Order order = orderRepository.findById(orderId).orElseThrow(() -> new ResourceNotFoundException("Order not found!"));
        User currentUser = userService.getAuthenticatedUser();

        if (!order.getUser().getId().equals(currentUser.getId())) {
            throw new UnauthorizedException("You do not have permission to view this order");
        }
        return convertToDto(order);
    }
    @Transactional(readOnly = true)
    @Override
    public List<OrderDto> getUserOrders(Long userId) {
        List<Order> orders = orderRepository.findByUserId(userId);
       return orders.stream().map(this:: convertToDto).toList();
    }
    @Override
    public OrderDto convertToDto(Order order) {
        return  orderMapper.toOrderDto(order);

    }
    @Transactional(readOnly = true)
    @Override
    public List<OrderDto> getAllOrders() {
        return orderRepository.findAllByOrderByOrderDateDesc()
                .stream()
                .map(orderMapper::toOrderDto)
                .toList();
    }

}
