//package com.wellfed.backend.config;
//
//import java.util.concurrent.TimeUnit;
//
//import org.slf4j.Logger;
//import org.slf4j.LoggerFactory;
//import org.springframework.cache.CacheManager;
//import org.springframework.cache.annotation.EnableCaching;
//import org.springframework.cache.caffeine.CaffeineCacheManager;
//import org.springframework.context.annotation.Bean;
//import org.springframework.context.annotation.Configuration;
//
//import com.github.benmanes.caffeine.cache.Caffeine;
//
/// **
// * Configuration for application caching
// */
//@Configuration
//@EnableCaching
//public class CacheConfig {
//
//    private static final Logger log = LoggerFactory.getLogger(CacheConfig.class);
//
//    /**
//     * Creates a cache manager for the application
//     *
//     * @return The cache manager
//     */
//    @Bean
//    public CacheManager cacheManager() {
//        log.info("Initializing cache manager for subscriptionStatus cache");
//
//        CaffeineCacheManager cacheManager = new CaffeineCacheManager("subscriptionStatus");
//        cacheManager.setCaffeine(Caffeine.newBuilder()
//                .maximumSize(20_000)      // Maximum 20,000 entries
//                .expireAfterWrite(10, TimeUnit.MINUTES)  // Reduced to 10 minutes for testing
//                .recordStats());          // For monitoring cache performance
//
//        // Ensure we allow null values to be cached
//        cacheManager.setAllowNullValues(true);
//
//        return cacheManager;
//    }
//}