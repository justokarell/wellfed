package com.freefare.backend.config;

import com.freefare.backend.security.JwtFilter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.http.HttpMethod;

import java.util.Arrays;
import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Value("${frontend.url}")
    private String frontendUrl;

    @Value("${aws.s3.bucket.name}")
    private String bucketName;

    @Value("${aws.s3.region}")
    private String region;

    @Autowired
    private JwtFilter jwtFilter;

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        
        // Allow both frontend and S3 bucket origins
        List<String> allowedOrigins = Arrays.asList(
            frontendUrl,
            String.format("https://%s.s3.amazonaws.com", bucketName),
            String.format("https://%s.s3.%s.amazonaws.com", bucketName, region)
        );
        configuration.setAllowedOrigins(allowedOrigins);
        
        // Only allow necessary methods for receipt verification
        configuration.setAllowedMethods(Arrays.asList("POST", "OPTIONS"));
        
        // Only allow necessary headers
        configuration.setAllowedHeaders(Arrays.asList("Content-Type"));
        
        // Don't allow credentials for S3-hosted forms
        configuration.setAllowCredentials(false);
        configuration.setExposedHeaders(Arrays.asList("Access-Control-Allow-Origin"));

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        
        // Use the same configuration for the verification endpoint
        source.registerCorsConfiguration("/api/donation-receipts/ext-confirm", configuration);
        
        // Separate configuration for authenticated endpoints
        CorsConfiguration authenticatedConfig = new CorsConfiguration();
        authenticatedConfig.setAllowedOrigins(List.of(frontendUrl));
        authenticatedConfig.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        authenticatedConfig.setAllowedHeaders(Arrays.asList("Authorization", "Content-Type", "Accept"));
        authenticatedConfig.setAllowCredentials(true);
        source.registerCorsConfiguration("/api/**", authenticatedConfig);

        return source;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .csrf(AbstractHttpConfigurer::disable)
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(HttpMethod.OPTIONS, "/api/donation-receipts/ext-confirm").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/donation-receipts/ext-confirm").permitAll()
                .requestMatchers("/api/donation-locations/**").authenticated()
                .requestMatchers("/api/donate/**").authenticated()
                .requestMatchers("/api/profile/**").authenticated()
                .anyRequest().permitAll()
            )
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
} 