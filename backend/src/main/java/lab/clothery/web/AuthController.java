package lab.clothery.web;

import io.swagger.v3.oas.annotations.tags.Tag;

import jakarta.validation.Valid;
import lab.clothery.model.User;
import lab.clothery.repo.UserRepo;
import lab.clothery.security.TokenService;
import lab.clothery.web.Dtos.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@RestController
@Tag(name = "Authentication")
@RequestMapping("/api/auth")
public class AuthController {
    private final UserRepo users;
    private final PasswordEncoder encoder;
    private final TokenService tokens;

    /** Brute-force protection: after 5 wrong passwords an email is locked for 5 minutes. */
    private record Attempts(int count, Instant since) {}
    private final Map<String, Attempts> failed = new ConcurrentHashMap<>();

    public AuthController(UserRepo users, PasswordEncoder encoder, TokenService tokens) {
        this.users = users; this.encoder = encoder; this.tokens = tokens;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody Credentials c) {
        String email = c.email().trim().toLowerCase();
        if (users.findByEmail(email).isPresent())
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
        User u = users.save(new User(email, encoder.encode(c.password()), "USER"));
        return new AuthResponse(tokens.issue(u), u.getEmail(), u.getRole());
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody Credentials c) {
        String email = c.email().trim().toLowerCase();
        Attempts a = failed.get(email);
        if (a != null && a.since().isBefore(Instant.now().minusSeconds(300))) { failed.remove(email); a = null; }
        if (a != null && a.count() >= 5)
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Too many attempts, try again in a few minutes");
        User u = users.findByEmail(email)
                .filter(x -> encoder.matches(c.password(), x.getPasswordHash()))
                .orElse(null);
        if (u == null) {
            failed.merge(email, new Attempts(1, Instant.now()), (o, n) -> new Attempts(o.count() + 1, o.since()));
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Wrong email or password");
        }
        failed.remove(email);
        if (u.isBlocked()) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This account has been blocked");
        return new AuthResponse(tokens.issue(u), u.getEmail(), u.getRole());
    }
}
