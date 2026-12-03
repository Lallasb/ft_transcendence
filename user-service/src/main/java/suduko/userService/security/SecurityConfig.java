package suduko.userService.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.annotation.web.configurers.SessionManagementConfigurer;  
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import lombok.AllArgsConstructor;
import suduko.userService.filters.JwtFilter;

import org.springframework.http.HttpMethod;
@Configuration
@EnableWebSecurity
@AllArgsConstructor 
public class SecurityConfig {

  private final UserDetailsService userDetailsService;
  private final JwtFilter jwtFilter;
  @Bean
  public PasswordEncoder passwordEncoder() {
    return new BCryptPasswordEncoder();
  }

  @Bean 
  public AuthenticationManager authenticationManager(AuthenticationConfiguration confg) throws Exception
  {
    return confg.getAuthenticationManager();
  }

  @Bean 
  public AuthenticationProvider authenticationProvider()
  {   
     var provider = new DaoAuthenticationProvider(userDetailsService);
     provider.setPasswordEncoder(passwordEncoder());

     return provider;
  }

  @Bean
  public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    http
        .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .csrf(AbstractHttpConfigurer::disable)
        .authorizeHttpRequests(auth -> auth
        .requestMatchers(HttpMethod.POST, "/internal/auth/**").permitAll()
        .requestMatchers(HttpMethod.GET, "/internal/auth/me").permitAll()
        
        .requestMatchers(HttpMethod.GET, "/internal/auth/users/**").permitAll()

        .anyRequest().authenticated().and().oauth2()
        // .anyRequest().permitAll()
        )
        .addFilterBefore(jwtFilter,UsernamePasswordAuthenticationFilter.class);
        
    return http.build();
  }
}





