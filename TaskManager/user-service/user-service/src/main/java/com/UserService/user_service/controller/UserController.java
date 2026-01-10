package com.UserService.user_service.controller;

import com.UserService.user_service.model.User;
import com.UserService.user_service.service.UserServiceInterface;
import com.UserService.user_service.service.UserServiceImpl;
import com.UserService.user_service.service.dto.UpdateDTO;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class UserController {

    private static final Logger log = LoggerFactory.getLogger(UserController.class);

    @Autowired
    private UserServiceInterface userServiceInterface;

    @Autowired
    private UserServiceImpl userServiceImpl;

    @Autowired
    private BCryptPasswordEncoder passwordEncoder;

    @Value("${jwt.secret:MyVeryLongSharedSecretKey_AtLeast32Chars!!}")
    private String jwtSecret;

    @GetMapping("/")
    public String home() {
        return "User Service is running!";
    }

    @PostMapping("/users/register")
    public ResponseEntity<User> registerUser(@RequestBody UpdateDTO.UserRegistrationDTO registrationDTO) {
        User user = userServiceInterface.registerUser(
                registrationDTO.getUsername(),
                registrationDTO.getEmail(),
                registrationDTO.getPassword()
        );
        return ResponseEntity.ok(user);
    }

    @PostMapping("/users/login")
    public ResponseEntity<String> login(@RequestBody UpdateDTO.LoginRequest loginRequest) {
        User foundUser = userServiceInterface.findByUsername(loginRequest.getUsername());
        log.info("Login attempt for username: {}, password: {}", loginRequest.getUsername(), loginRequest.getPassword());
        if (foundUser != null && passwordEncoder.matches(loginRequest.getPassword(), foundUser.getPassword())) {
            String token = Jwts.builder()
                    .setSubject(foundUser.getId().toString())
                    .claim("username", foundUser.getUsername())
                    .claim("userId", foundUser.getId())
                    .claim("roles", List.of("USER"))
                    .setIssuedAt(new Date())
                    .setExpiration(new Date(System.currentTimeMillis() + 1000 * 60 * 60)) // 1 hour
                    .signWith(SignatureAlgorithm.HS256, jwtSecret.getBytes(StandardCharsets.UTF_8))
                    .compact();
            log.info("Login successful for username: {}", loginRequest.getUsername());
            return ResponseEntity.ok(token);
        }
        log.error("Invalid credentials for username: {}", loginRequest.getUsername());
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid credentials");
    }

    @PutMapping("/users/{userId}/username")
    public ResponseEntity<Void> updateUsername(@PathVariable Long userId, @RequestBody String newUsername, Authentication authentication) {
        newUsername = newUsername.replace("\"", "");
        log.info("Updating username for userId: {}, newUsername: {}, auth: {}", userId, newUsername, authentication);
        if (!(authentication.getPrincipal() instanceof UserDetails)) {
            log.warn("Invalid principal type: {}", authentication.getPrincipal().getClass());
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(null);
        }
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        String authenticatedUsername = userDetails.getUsername();
        User user = userServiceInterface.findByUsername(authenticatedUsername);
        if (user == null) {
            log.warn("User not found for username: {}", authenticatedUsername);
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(null);
        }
        if (!user.getId().equals(userId)) {
            log.warn("Forbidden: userId {} does not match authenticated user ID {}", userId, user.getId());
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(null);
        }
        userServiceInterface.changeUsername(userId, newUsername);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/users/{userId}/password")
    public ResponseEntity<Void> updatePassword(@PathVariable Long userId, @RequestBody String newPassword, Authentication authentication) {
        newPassword = newPassword.replace("\"", "");
        log.info("Updating password for userId: {}, newPassword: {}, auth: {}", userId, newPassword, authentication);
        if (!(authentication.getPrincipal() instanceof UserDetails)) {
            log.warn("Invalid principal type: {}", authentication.getPrincipal().getClass());
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(null);
        }
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        String authenticatedUsername = userDetails.getUsername();
        User user = userServiceInterface.findByUsername(authenticatedUsername);
        if (user == null) {
            log.warn("User not found for username: {}", authenticatedUsername);
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(null);
        }
        if (!user.getId().equals(userId)) {
            log.warn("Forbidden: userId {} does not match authenticated user ID {}", userId, user.getId());
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(null);
        }
        userServiceInterface.changePassword(userId, newPassword);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/users/forgot-password")
    public ResponseEntity<String> forgotPassword(@RequestBody UpdateDTO.ForgotPasswordRequest request) {
        String tempPassword = userServiceInterface.resetPassword(request.getEmail());
        return ResponseEntity.ok("Temporary password generated. Check server logs.");
    }

    @GetMapping("/users/{userId}")
    public ResponseEntity<UpdateDTO.UserDTO> getUser(@PathVariable Long userId, Authentication authentication) {
        log.info("Getting user for userId: {}, auth: {}", userId, authentication);
        if (!(authentication.getPrincipal() instanceof UserDetails)) {
            log.warn("Invalid principal type: {}", authentication.getPrincipal().getClass());
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(null);
        }
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        String authenticatedUsername = userDetails.getUsername();
        User user = userServiceInterface.findByUsername(authenticatedUsername);
        if (user == null) {
            log.warn("User not found for username: {}", authenticatedUsername);
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(null);
        }
        if (!user.getId().equals(userId)) {
            log.warn("Forbidden: userId {} does not match authenticated user ID {}", userId, user.getId());
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(null);
        }
        return ResponseEntity.ok(new UpdateDTO.UserDTO(user.getId(), user.getUsername(), user.getEmail()));
    }

    // Forgot Password Endpoints
    @PostMapping("/users/forgot-password/send-code")
    public ResponseEntity<String> sendResetCode(@RequestBody Map<String, String> request) {
        try {
            String email = request.get("email");
            userServiceImpl.generateResetCode(email);
            log.info("Reset code sent for email: {}", email);
            return ResponseEntity.ok("Reset code sent to " + email);
        } catch (Exception e) {
            log.error("Error sending reset code: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Failed to send reset code: " + e.getMessage());
        }
    }

    @PostMapping("/users/forgot-password/verify-and-reset")
    public ResponseEntity<String> verifyAndResetPassword(@RequestBody Map<String, String> request) {
        try {
            String email = request.get("email");
            String code = request.get("code");
            String newPassword = request.get("newPassword");
            userServiceImpl.resetPassword(email, code, newPassword);
            log.info("Password reset successful for email: {}", email);
            return ResponseEntity.ok("Password reset successful");
        } catch (Exception e) {
            log.error("Error resetting password: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Failed to reset password: " + e.getMessage());
        }
    }
}
