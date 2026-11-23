package lab.clothery.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/** Describes the API for Swagger UI (/swagger-ui.html) and adds the "Authorize" button for the JWT. */
@Configuration
public class OpenApiConfig {
    @Bean
    OpenAPI clotheryApi() {
        return new OpenAPI()
                .info(new Info().title("Clothery API").version("1.0")
                        .description("Wardrobe and outfit planner. Log in via POST /api/auth/login, "
                                + "press Authorize and paste the token to call the protected endpoints."))
                .components(new Components().addSecuritySchemes("bearerAuth",
                        new SecurityScheme().type(SecurityScheme.Type.HTTP).scheme("bearer").bearerFormat("JWT")))
                .addSecurityItem(new SecurityRequirement().addList("bearerAuth"));
    }
}
