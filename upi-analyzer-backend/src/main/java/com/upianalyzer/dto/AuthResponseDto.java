package com.upianalyzer.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponseDto {
    private String token;
    private String refreshToken;
    private UserDto user;
    @Builder.Default
    private String tokenType = "Bearer";
    private Long expiresIn;
    private String error;
}
