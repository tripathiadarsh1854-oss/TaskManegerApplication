package com.UserService.user_service.repository;

import com.UserService.user_service.model.ResetCode;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ResetCodeRepository extends JpaRepository<ResetCode, Long> {
    Optional<ResetCode> findByEmailAndCode(String email, String code);
    void deleteByEmail(String email); // To clean up old codes for the same email
}
