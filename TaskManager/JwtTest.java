import java.security.Key;
import java.util.Base64;

import javax.crypto.spec.SecretKeySpec;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;

public class JwtTest {
    public static void main(String[] args) {
        // 1. Your base64 encoded secret (from application.properties)
        String secretBase64 = "bXktc3VwZXItbG9uZy1zZWNyZXQta2V5LXdyaGljaC1pcy12ZXJ5LXNlY3VyZS0xMjM0NTY";

        // 2. Decode Base64 -> raw bytes
        byte[] decodedKey = Base64.getDecoder().decode(secretBase64);

        // 3. Build HMAC-SHA256 key
        Key key = new SecretKeySpec(decodedKey, SignatureAlgorithm.HS256.getJcaName());

        // 4. Generate JWT
        String jws = Jwts.builder()
                .claim("user", "adarsh")
                .claim("role", "admin")
                .signWith(key, SignatureAlgorithm.HS256)
                .compact();

        System.out.println("Generated JWT: " + jws);
    }
}
