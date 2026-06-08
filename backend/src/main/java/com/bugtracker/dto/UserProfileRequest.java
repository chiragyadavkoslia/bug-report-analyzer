package com.bugtracker.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class UserProfileRequest {
    @NotBlank
    private String fullName;

    @NotBlank
    @Email
    private String email;

    private String currentPassword;
    private String newPassword;
}
