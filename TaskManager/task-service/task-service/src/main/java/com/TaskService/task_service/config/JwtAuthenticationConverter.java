 package com.TaskService.task_service.config;
import org.springframework.core.convert.converter.Converter;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;

import java.util.Collection;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Component
public class JwtAuthenticationConverter implements Converter<Jwt, AbstractAuthenticationToken> {

    @Override
    public AbstractAuthenticationToken convert(Jwt jwt) {
        Long userId = jwt.getClaim("userId"); // Ensure your JWT includes a "userId" claim
        if (userId == null) {
            throw new IllegalArgumentException("userId claim is missing in JWT");
        }

        // Extract authorities from JWT (e.g., from a "roles" or "authorities" claim)
        Collection<SimpleGrantedAuthority> authorities = extractAuthorities(jwt);

        // Use userId.toString() as the principal
        return new JwtAuthenticationToken(jwt, authorities, userId.toString());
    }

    private Collection<SimpleGrantedAuthority> extractAuthorities(Jwt jwt) {
        // Check for a "roles" or "authorities" claim in the JWT
        List<String> roles = jwt.getClaimAsStringList("roles"); // Adjust claim name based on your JWT
        if (roles == null || roles.isEmpty()) {
            // Default to ROLE_USER if no roles are found
            return Collections.singletonList(new SimpleGrantedAuthority("ROLE_USER"));
        }
        // Convert roles to GrantedAuthority objects
        return roles.stream()
                .map(role -> new SimpleGrantedAuthority("ROLE_" + role.toUpperCase()))
                .collect(Collectors.toList());
    }
}
