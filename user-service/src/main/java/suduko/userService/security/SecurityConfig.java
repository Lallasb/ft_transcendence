

package suduko.userService.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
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
import suduko.userService.security.OAuth2SuccessHandler;
@Configuration
@EnableWebSecurity
@AllArgsConstructor 
public class SecurityConfig {

  private final UserDetailsService userDetailsService;
  private final JwtFilter jwtFilter;
  private final OAuth2SuccessHandler oAuth2SuccessHandler;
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
        // .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .sessionManagement(session ->
    session.sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED))
        .csrf(AbstractHttpConfigurer::disable)
        .authorizeHttpRequests(auth -> auth
        .requestMatchers(HttpMethod.POST, "/internal/auth/signin","/internal/auth/signup").permitAll()
        .requestMatchers(HttpMethod.GET, "/internal/auth/users/**").permitAll()
        .requestMatchers("/oauth2/**", "/login/oauth2/**").permitAll()
        .requestMatchers(HttpMethod.GET, "/internal/auth/{id}").permitAll()
        .requestMatchers(HttpMethod.GET, "/internal/auth/avatars/**").permitAll()
        .anyRequest().authenticated()
        // .anyRequest().permitAll()
        )
        .oauth2Login(oauth2 -> oauth2.successHandler(oAuth2SuccessHandler))
        .addFilterBefore(jwtFilter,UsernamePasswordAuthenticationFilter.class);
        
    return http.build();
  }
}

//add https url redirect





