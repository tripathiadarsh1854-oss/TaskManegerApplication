package com.UserService.user_service.service;
import com.UserService.user_service.model.User;
import com.UserService.user_service.repository.ResetCodeRepository;
import com.UserService.user_service.repository.UserRepository;
import com.UserService.user_service.model.ResetCode;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.Random;

@Service
public class UserServiceImpl implements UserServiceInterface, UserDetailsService {

    private static final Logger log = LoggerFactory.getLogger(UserServiceImpl.class);

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BCryptPasswordEncoder passwordEncoder;

    @Autowired
    private ResetCodeRepository resetCodeRepository;

    @Autowired
    private JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Override
    public User registerUser(String username, String email, String password) {
        log.info("Registering user: username={}, email={}", username, email);
        if (username == null || username.trim().isEmpty()) {
            throw new IllegalArgumentException("Username cannot be empty");
        }
        if (email == null || email.trim().isEmpty()) {
            throw new IllegalArgumentException("Email cannot be empty");
        }
        if (password == null || password.length() < 8) {
            throw new IllegalArgumentException("Password must be at least 8 characters long");
        }
        if (userRepository.findByUsername(username) != null) {
            throw new IllegalArgumentException("Username already exists");
        }
        if (userRepository.findByEmail(email) != null) {
            throw new IllegalArgumentException("Email already exists");
        }
        User user = new User();
        user.setUsername(username);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));
        user = userRepository.save(user);
        log.info("User registered successfully: id={}", user.getId());
        return user;
    }

    @Override
    public User getUserById(Long userId) {
        return null;
    }

    @Override
    public User findByUsername(String username) {
        log.debug("Finding user by username: {}", username);
        return userRepository.findByUsername(username);
    }

    @Override
    public User saveUser(User user) {
        return null;
    }

    @Override
    public void changeUsername(Long userId, String newUsername) {
        log.info("Changing username for userId: {}, newUsername={}", userId, newUsername);
        if (newUsername == null || newUsername.trim().isEmpty()) {
            throw new IllegalArgumentException("New username cannot be empty");
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with ID: " + userId));
        if (userRepository.findByUsername(newUsername) != null && !user.getUsername().equals(newUsername)) {
            throw new IllegalArgumentException("Username already exists");
        }
        user.setUsername(newUsername);
        userRepository.save(user);
        log.info("Username changed for userId: {} to {}", userId, newUsername);
    }

    @Override
    public void changePassword(Long userId, String newPassword) {
        log.info("Changing password for userId: {}, newPassword length={}", userId, newPassword != null ? newPassword.length() : 0);
        if (newPassword == null || newPassword.length() < 8) {
            throw new IllegalArgumentException("Password must be at least 8 characters long");
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found with ID: " + userId));
        String encodedPassword = passwordEncoder.encode(newPassword);
        log.info("Encoded password hash: {}", encodedPassword);
        user.setPassword(encodedPassword);
        userRepository.save(user);
        log.info("Password changed for userId: {}", userId);
    }

    @Override
    public String resetPassword(String email) {
        log.info("Resetting password for email: {}", email);
        if (email == null || email.trim().isEmpty()) {
            throw new IllegalArgumentException("Email cannot be empty");
        }
        String cleanedEmail = email.replaceAll("^\"|\"$", "").trim();
        if (!cleanedEmail.matches("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+$")) {
            throw new IllegalArgumentException("Invalid email format");
        }
        User user = userRepository.findByEmail(cleanedEmail);
        if (user == null) {
            throw new IllegalArgumentException("Email not found");
        }
        String tempPassword = generateTempPassword();
        String encodedTempPassword = passwordEncoder.encode(tempPassword);
        log.info("Generated temporary password: {} (hash: {}) for email: {}", tempPassword, encodedTempPassword, cleanedEmail);
        user.setPassword(encodedTempPassword);
        userRepository.save(user);
        return tempPassword;
    }

    private String generateTempPassword() {
        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
        Random random = new Random();
        StringBuilder sb = new StringBuilder(10);
        for (int i = 0; i < 10; i++) {
            sb.append(chars.charAt(random.nextInt(chars.length())));
        }
        return sb.toString();
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        log.debug("Loading UserDetails for username: {}", username);
        User user = userRepository.findByUsername(username);
        if (user == null) {
            throw new UsernameNotFoundException("User not found: " + username);
        }
        return org.springframework.security.core.userdetails.User
                .withUsername(user.getUsername())
                .password(user.getPassword())
                .authorities("ROLE_USER")
                .build();
    }

    @Override
    @Transactional
    public String generateResetCode(String email) {
        log.info("Generating reset code for email: {}", email);
        Optional<User> user = Optional.ofNullable(userRepository.findByEmail(email));
        if (user.isEmpty()) {
            throw new IllegalArgumentException("Email not found");
        }

        Random random = new Random();
        String code = String.format("%06d", random.nextInt(1000000));

        // Check if user exists
        User userEmailCheck = userRepository.findByEmail(email);
        if (userEmailCheck == null) {
            log.warn("No user found with email: {}", email);
            throw new RuntimeException("No user found with the provided email");
        }

        resetCodeRepository.deleteByEmail(email);
        // Generate new reset code
        ResetCode resetCode = new ResetCode();
        resetCode.setEmail(email);
        resetCode.setCode(code);
        resetCode.setExpiryDate(LocalDateTime.now().plusHours(1)); // Expires in 1 hour
        resetCodeRepository.save(resetCode);

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom("projectspecific1854@gmail.com");
        message.setTo(email);
        message.setSubject("Password Reset Code");
        message.setText("Your password reset code is: " + code + "\nThis code expires in 10 minutes.");
        mailSender.send(message);

        log.info("Reset code sent to email: {}", email);
        return code;
    }

    @Override
    @Transactional
    public boolean verifyResetCode(String email, String code) {
        log.debug("Verifying reset code for email: {}, code: {}", email, code);
        Optional<ResetCode> resetCode = resetCodeRepository.findByEmailAndCode(email, code);
        return resetCode.isPresent() && resetCode.get().getExpiryDate().isAfter(LocalDateTime.now());
    }

    @Override
    @Transactional
    public void resetPassword(String email, String code, String newPassword) {
        log.info("Resetting password for email: {}", email);
        if (!verifyResetCode(email, code)) {
            throw new IllegalArgumentException("Invalid or expired code");
        }
        Optional<User> user = Optional.ofNullable(userRepository.findByEmail(email));
        if (user.isEmpty()) {
            throw new IllegalArgumentException("User not found");
        }
        User updatedUser = user.get();
        updatedUser.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(updatedUser);
        resetCodeRepository.deleteByEmail(email);
        log.info("Password reset successful for email: {}", email);
    }
}
