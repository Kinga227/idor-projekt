package com.example.idor.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "orders")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    private User user;

    private String fullName;
    private String address;
    private String phoneNumber;
    private Double totalAmount;
    private LocalDateTime orderDate = LocalDateTime.now();

    @ElementCollection
    @CollectionTable(name = "order_items_summary", joinColumns = @JoinColumn(name = "order_id"))
    @Column(name = "product_summary")
    private List<String> orderDetails;
}
