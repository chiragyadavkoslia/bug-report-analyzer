package com.bugtracker.service;

import com.bugtracker.dto.*;

import java.util.List;

public interface AuthService {
    JwtResponse authenticateUser(LoginRequest loginRequest);
    MessageResponse registerUser(SignupRequest signupRequest);
    UserResponse updateProfile(Long userId, UserProfileRequest profileRequest);
    List<UserResponse> getAllUsers();
    List<UserResponse> getUsersByRole(String roleName);
}
