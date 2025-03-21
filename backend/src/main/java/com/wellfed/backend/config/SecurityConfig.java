package com.wellfed.backend.config;

import com.wellfed.backend.security.JwtFilter;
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
    public CorsConfigurationSource awsCorsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        
        // Allow S3 bucket origins
        List<String> allowedOrigins = Arrays.asList(
            frontendUrl,
            String.format("https://%s.s3.amazonaws.com", bucketName),
            String.format("https://%s.s3.%s.amazonaws.com", bucketName, region)
        );
        configuration.setAllowedOrigins(allowedOrigins);
        
        // Allow necessary methods and headers
        configuration.setAllowedMethods(Arrays.asList("POST", "OPTIONS"));
        configuration.setAllowedHeaders(Arrays.asList("Content-Type", "Origin", "Accept"));
        configuration.setAllowCredentials(false);
        
        // Add standard CORS headers
        configuration.addExposedHeader("Access-Control-Allow-Origin");
        configuration.addExposedHeader("Access-Control-Allow-Methods");
        configuration.addExposedHeader("Access-Control-Allow-Headers");
        
        // Set max age for preflight requests
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/donation-receipts/ext-confirm", configuration);  // Add leading slash
        
        // Keep existing configuration for authenticated endpoints
        CorsConfiguration authenticatedConfig = new CorsConfiguration();
        authenticatedConfig.setAllowedOrigins(List.of(frontendUrl));
        authenticatedConfig.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        authenticatedConfig.setAllowedHeaders(Arrays.asList("Authorization", "Content-Type", "Accept"));
        authenticatedConfig.setAllowCredentials(true);
        source.registerCorsConfiguration("/api/**", authenticatedConfig);

        // Add Stripe webhook CORS configuration
        CorsConfiguration stripeWebhookConfig = new CorsConfiguration();
        stripeWebhookConfig.setAllowedOrigins(Arrays.asList("*"));  // Stripe can call from various IPs
        stripeWebhookConfig.setAllowedMethods(Arrays.asList("POST", "OPTIONS"));
        stripeWebhookConfig.setAllowedHeaders(Arrays.asList("Content-Type", "Stripe-Signature"));
        stripeWebhookConfig.setAllowCredentials(false);
        source.registerCorsConfiguration("/api/payment/webhook", stripeWebhookConfig);

        return source;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .cors(cors -> cors.configurationSource(awsCorsConfigurationSource()))
            .csrf(AbstractHttpConfigurer::disable)
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(HttpMethod.OPTIONS, "/api/donation-receipts/ext-confirm").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/donation-receipts/ext-confirm").permitAll()
                    .requestMatchers(HttpMethod.POST, "/api/payment/webhook").permitAll()  // Allow Stripe webhook calls
                .requestMatchers("/api/donation-locations/**").authenticated()
                .requestMatchers("/api/donate/**").authenticated()
                .requestMatchers("/api/profile/**").authenticated()
                .requestMatchers("/api/donation-receipts/bulk-validate").authenticated()
                    .requestMatchers("/api/donation-receipts/bulk-delete").authenticated()
                .anyRequest().permitAll()
            )
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
} 