package com.example.idor.controller;

import com.example.idor.dto.in.OrderRequest;
import com.example.idor.model.CartItem;
import com.example.idor.model.Order;
import com.example.idor.model.Product;
import com.example.idor.model.User;
import com.example.idor.repository.CartItemRepository;
import com.example.idor.repository.OrderRepository;
import com.example.idor.repository.ProductRepository;
import com.example.idor.repository.UserRepository;
import jakarta.transaction.Transactional;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/cart")
@Slf4j
public class CartController {

    private final CartItemRepository cartItemRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;

    public CartController(CartItemRepository cartItemRepository,
                          UserRepository userRepository,
                          ProductRepository productRepository,
                          OrderRepository orderRepository) {
        this.cartItemRepository = cartItemRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
    }

    @GetMapping
    public ResponseEntity<List<CartItem>> getCart() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        log.info("User '{}' is fetching their cart", username);
        User user = userRepository.findByUsername(username).orElseThrow();
        return ResponseEntity.ok(cartItemRepository.findByUser(user));
    }

    @PostMapping("/add/{productId}/{quantity}")
    @Transactional
    public ResponseEntity<?> addToCart(@PathVariable Long productId, @PathVariable int quantity) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByUsername(username).orElseThrow();
        Product product = productRepository.findById(productId).orElseThrow();

        if (product.getStock() < quantity) {
            log.warn("User '{}' attempted to buy more of '{}' than available", username, product.getName());
            return ResponseEntity.badRequest().body("Only " + product.getStock() + " items left in stock");
        }

        log.info("Adding {} units of '{}' to user '{}' cart", quantity, product.getName(), username);
        product.setStock(product.getStock() - quantity);
        productRepository.save(product);

        CartItem item = cartItemRepository.findByUserAndProduct(user, product)
                .map(existingItem -> {
                    existingItem.setQuantity(existingItem.getQuantity() + quantity);
                    return existingItem;
                })
                .orElse(new CartItem(null, user, product, quantity));

        cartItemRepository.save(item);
        return ResponseEntity.ok(quantity + " product(s) added to cart");
    }

    @PutMapping("/update/{itemId}/{delta}")
    @Transactional
    public ResponseEntity<?> updateQuantity(@PathVariable Long itemId, @PathVariable int delta) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        CartItem item = cartItemRepository.findById(itemId).orElseThrow();
        Product product = item.getProduct();

        log.info("User '{}' updating quantity for '{}' by delta: {}", username, product.getName(), delta);

        if (delta > 0) {
            if (product.getStock() < delta) {
                log.warn("Update failed for user '{}': insufficient stock for product '{}'", username, product.getName());
                return ResponseEntity.badRequest().body("Insufficient stock!");
            }
            product.setStock(product.getStock() - delta);
        } else {
            product.setStock(product.getStock() + Math.abs(delta));
        }

        item.setQuantity(item.getQuantity() + delta);

        if (item.getQuantity() <= 0) {
            log.info("Item '{}' reached 0 quantity, removing from user '{}' cart", product.getName(), username);
            cartItemRepository.delete(item);
        } else {
            cartItemRepository.save(item);
        }

        productRepository.save(product);
        return ResponseEntity.ok("Quantity updated");
    }

    @DeleteMapping("/remove/{itemId}")
    @Transactional
    public ResponseEntity<?> removeFromCart(@PathVariable Long itemId) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        CartItem item = cartItemRepository.findById(itemId).orElseThrow();
        Product product = item.getProduct();

        log.info("User '{}' removing product '{}' from cart entirely", username, product.getName());
        product.setStock(product.getStock() + item.getQuantity());
        productRepository.save(product);

        cartItemRepository.delete(item);
        return ResponseEntity.ok("Product deleted from cart, stock updated");
    }

    @PostMapping("/checkout")
    @Transactional
    public ResponseEntity<?> checkout(@RequestBody OrderRequest request) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        log.info("User '{}' initiating checkout process", username);

        User user = userRepository.findByUsername(username).orElseThrow();
        List<CartItem> cartItems = cartItemRepository.findByUser(user);

        if (cartItems.isEmpty()) {
            log.warn("User '{}' tried to checkout with an empty cart", username);
            return ResponseEntity.badRequest().body("Your cart is empty!");
        }

        double calculatedTotal = cartItems.stream()
                .mapToDouble(item -> item.getProduct().getPrice() * item.getQuantity())
                .sum();

        Order order = new Order();
        order.setUser(user);
        order.setFullName(request.getFullName());
        order.setAddress(request.getAddress());
        order.setPhoneNumber(request.getPhoneNumber());
        order.setTotalAmount(calculatedTotal);

        List<String> details = new ArrayList<>();

        for (CartItem item : cartItems) {
            details.add(item.getProduct().getName() + " (" + item.getQuantity() + " pcs)");
        }
        order.setOrderDetails(details);

        orderRepository.save(order);
        cartItemRepository.deleteByUser(user);

        log.info("Order successfully placed for user '{}'. Order ID: {}", username, order.getId());
        return ResponseEntity.ok("Order placed successfully!");
    }

    @GetMapping("/my-orders")
    public ResponseEntity<List<Order>> getMyOrders() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        log.info("User '{}' fetching their order history", username);
        User user = userRepository.findByUsername(username).orElseThrow();
        List<Order> orders =orderRepository.findByUserOrderByOrderDateDesc(user);

        return ResponseEntity.ok(orders);
    }
}
