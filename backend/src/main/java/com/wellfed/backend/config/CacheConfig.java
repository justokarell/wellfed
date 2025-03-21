package com.wellfed.backend.config;

import com.github.benmanes.caffeine.cache.Caffeine;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.caffeine.CaffeineCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.concurrent.TimeUnit;

/**
 * Configuration for application caching
 */
@Configuration
@EnableCaching
public class CacheConfig {

    /**
     * Creates a cache manager for the application
     *
     * @return The cache manager
     */
    @Bean
    public CacheManager cacheManager() {
        CaffeineCacheManager cacheManager = new CaffeineCacheManager("subscriptionStatus");
        cacheManager.setCaffeine(Caffeine.newBuilder()
                .maximumSize(20_000)      // Maximum 20,000 entries
                .expireAfterWrite(1, TimeUnit.DAYS)  // 1 day TTL
                .recordStats());          // For monitoring cache performance
        return cacheManager;
    }

} 