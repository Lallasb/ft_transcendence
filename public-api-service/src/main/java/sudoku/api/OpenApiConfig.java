
package sudoku.api;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;

import java.io.IOException;
import java.net.HttpURLConnection;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;

@Configuration
public class OpenApiConfig {
        
    @Bean
    public OpenAPI publicApiDocumentation() {
        String schemeName = "ApiKeyAuth";

        return new OpenAPI()
                .info(new Info()
                        .title("Sudoku Public API")
                        .version("1.0.0")
                        .description("Public API for managing games"))
                .components(new Components()
                        .addSecuritySchemes(schemeName,
                                new SecurityScheme()
                                        .type(SecurityScheme.Type.APIKEY)
                                        .in(SecurityScheme.In.HEADER)
                                        .name("X-API-KEY")))
                .addSecurityItem(
                        new SecurityRequirement().addList(schemeName));
    }
}
