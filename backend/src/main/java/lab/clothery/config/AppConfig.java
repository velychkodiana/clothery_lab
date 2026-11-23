package lab.clothery.config;

import lab.clothery.model.User;
import lab.clothery.repo.UserRepo;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Path;

@Configuration
public class AppConfig implements WebMvcConfigurer {
    private static final Logger log = LoggerFactory.getLogger(AppConfig.class);

    @Value("${app.upload-dir}") private String uploadDir;

    /** Serve uploaded photos at /uploads/<file>. File names are random UUIDs. */
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations(Path.of(uploadDir).toAbsolutePath().toUri().toString());
    }

    /**
     * Makes sure the moderator account exists. It is created on first start; if an account with
     * this e-mail already exists it is promoted to moderator (its password is not changed).
     */
    @Bean
    CommandLineRunner seedAdmin(UserRepo users, PasswordEncoder encoder,
                                @Value("${app.admin-email}") String email,
                                @Value("${app.admin-password}") String password) {
        return args -> {
            var existing = users.findByEmail(email);
            if (existing.isEmpty()) {
                users.save(new User(email, encoder.encode(password), "ADMIN"));
                log.info("Moderator account created: {}", email);
            } else if (!"ADMIN".equals(existing.get().getRole())) {
                existing.get().setRole("ADMIN");
                users.save(existing.get());
                log.info("Existing account promoted to moderator: {}", email);
            } else {
                log.info("Moderator account: {}", email);
            }
        };
    }
}
