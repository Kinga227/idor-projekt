package com.example.idor.repository;

import com.example.idor.model.CartItem;
import com.example.idor.model.Product;
import com.example.idor.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

public interface CartItemRepository extends JpaRepository<CartItem, Long> {
    List<CartItem> findByUser(User user);
    Optional<CartItem> findByUserAndProduct(User user, Product product);

    @Transactional
    void deleteByUser(User user);

    @Modifying
    @Transactional
    void deleteByProductId(Long id);
}