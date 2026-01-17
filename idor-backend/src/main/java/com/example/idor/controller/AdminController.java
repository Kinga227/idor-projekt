package com.example.idor.controller;

import com.example.idor.model.Order;
import com.example.idor.repository.OrderRepository;
import com.example.idor.repository.ProductRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@Slf4j
public class AdminController {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;

    public AdminController(OrderRepository orderRepository, ProductRepository productRepository) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
    }

    @GetMapping("/orders")
    public ResponseEntity<List<Order>> getAllOrders() {
        log.info("Admin fetching all system orders");
        return ResponseEntity.ok(orderRepository.findAll());
    }

    @GetMapping("/stats")
    public ResponseEntity<?> getStats() {
        long totalOrders = orderRepository.count();
        long totalProducts = productRepository.count();
        return ResponseEntity.ok(java.util.Map.of(
                "totalOrders", totalOrders,
                "totalProducts", totalProducts
        ));
    }
}
