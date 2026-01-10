package com.UserService.user_service.service;

import com.UserService.user_service.model.User;

public interface UserServiceInterface {
    User findByUsername(String username);

    User saveUser(User user);

    // user change , forget , password
    void changeUsername(Long userId, String newUsername);

    void changePassword(Long userId, String newPassword);

    String resetPassword(String email);

    User registerUser(String username, String password, String email);

    User getUserById(Long userId);

    // reset the password
    String generateResetCode(String email);

    boolean verifyResetCode(String email, String code);

    void resetPassword(String email, String code, String newPassword);
}
