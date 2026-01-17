package com.example.idor.dto.out;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class LoginResponse {

    private Long userId;
    private String fullName;
    private String username;
    private String email;
    private boolean admin;
    private String token;

}
