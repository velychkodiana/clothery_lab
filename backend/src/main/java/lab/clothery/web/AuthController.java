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

@RestController
@Tag(name = "Authentication")
@RequestMapping("/api/auth")
public class AuthController {
    private final UserRepo users;
    private final PasswordEncoder encoder;
    private final TokenService tokens;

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
        User u = users.findByEmail(c.email().trim().toLowerCase())
                .filter(x -> encoder.matches(c.password(), x.getPasswordHash()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Wrong email or password"));
        if (u.isBlocked()) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This account has been blocked");
        return new AuthResponse(tokens.issue(u), u.getEmail(), u.getRole());
    }
}
