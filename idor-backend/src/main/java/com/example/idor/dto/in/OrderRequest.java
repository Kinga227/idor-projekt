package com.example.idor.dto.in;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class OrderRequest {

    @NotBlank(message = "Full name is required!")
    @Size(min = 3, max = 50, message = "Full name must be between 3 and 50 characters!")
    private String fullName;

    @NotBlank(message = "Shipping address is required!")
    private String address;

    @NotBlank(message = "Phone number is required!")
    @Pattern(regexp = "^(\\+?[0-9]{7,15})$", message = "Invalid phone number format!")
    private String phoneNumber;

    private Double totalAmount;
}