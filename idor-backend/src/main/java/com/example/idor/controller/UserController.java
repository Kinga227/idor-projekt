package com.example.idor.controller;

import com.example.idor.dto.in.LoginRequest;
import com.example.idor.dto.out.LoginResponse;
import com.example.idor.dto.in.RegisterRequest;
import com.example.idor.model.User;
import com.example.idor.repository.UserRepository;
import com.example.idor.service.JwtService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;
import lombok.extern.slf4j.Slf4j;

import java.util.Optional;

@RestController
@RequestMapping("/api/users")
@Slf4j
public class UserController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public UserController(UserRepository userRepository,
                          PasswordEncoder passwordEncoder,
                          JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        log.info("Login attempt for user: {}", request.getUsername());
        Optional<User> userOptional = userRepository.findByUsername(request.getUsername());

        if (userOptional.isPresent() && passwordEncoder.matches(request.getPassword(), userOptional.get().getPassword())) {
            User user = userOptional.get();
            String token = jwtService.generateToken(user.getUsername());

            log.info("Successful login for user: {}", user.getUsername());
            return ResponseEntity.ok(new LoginResponse(
                    user.getId(),
                    user.getFullName(),
                    user.getUsername(),
                    user.getEmail(),
                    user.isAdmin(),
                    token
            ));
        }

        log.warn("Failed login attempt for user: {}", request.getUsername());
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid credentials.");
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request, BindingResult result) {
        log.info("Registration attempt for username: {}", request.getUsername());

        if (result.hasErrors()) {
            String errorMessage = result.getAllErrors().get(0).getDefaultMessage();
            log.warn("Registration validation failed for {}: {}", request.getUsername(), errorMessage);
            return ResponseEntity.badRequest().body(errorMessage);
        }

        if (!request.getPassword().equals(request.getConfirmPassword())) {
            log.warn("Registration failed for {}: Passwords do not match", request.getUsername());
            return ResponseEntity.badRequest().body("Passwords do not match!");
        }

        if (userRepository.findByUsername(request.getUsername()).isPresent()) {
            log.warn("Registration failed: Username '{}' already exists", request.getUsername());
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Username already exists.");
        }

        User user = new User();
        user.setFullName(request.getFullName());
        user.setUsername(request.getUsername());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setEmail(request.getEmail());
        user.setAdmin(false);

        userRepository.save(user);
        log.info("User successfully registered: {}", request.getUsername());

        String token = jwtService.generateToken(user.getUsername());

        return ResponseEntity.status(HttpStatus.CREATED).body(new LoginResponse(
                user.getId(),
                user.getFullName(),
                user.getUsername(),
                user.getEmail(),
                user.isAdmin(),
                token
        ));
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser() {
        var auth = SecurityContextHolder.getContext().getAuthentication();

        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getName())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("You are not logged in");
        }

        String username = auth.getName();
        return userRepository.findByUsername(username)
                .map(user -> ResponseEntity.ok(new LoginResponse(
                        user.getId(),
                        user.getFullName(),
                        user.getUsername(),
                        user.getEmail(),
                        user.isAdmin(),
                        null
                )))
                .orElse(ResponseEntity.status(HttpStatus.UNAUTHORIZED).build());
    }
}
