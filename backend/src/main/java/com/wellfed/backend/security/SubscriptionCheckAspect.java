package com.wellfed.backend.security;

import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import com.wellfed.backend.exceptions.StripeInactiveSubscriptionException;
import com.wellfed.backend.services.StripeService;

/**
 * Aspect that checks if a user has an active subscription before allowing access to methods
 * annotated with @RequiresSubscription.
 */
@Aspect
@Component
public class SubscriptionCheckAspect {

    private static final Logger log = LoggerFactory.getLogger(SubscriptionCheckAspect.class);

    @Autowired
    private StripeService stripeService;

    /**
     * Checks if the current user has an active subscription before allowing access to
     * methods annotated with @RequiresSubscription.
     *
     * @param joinPoint The join point representing the intercepted method
     * @return The result of the method execution if the user has an active subscription
     * @throws Throwable If an error occurs or if the user doesn't have an active subscription
     */
    @Around("@annotation(com.wellfed.backend.security.RequiresSubscription)")
    public Object checkSubscription(ProceedingJoinPoint joinPoint) throws Throwable {
        // Get the current user's authentication
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null) {
            log.error("No authentication found when checking subscription");
            throw new StripeInactiveSubscriptionException("Authentication required");
        }

        String firebaseUid = authentication.getPrincipal().toString();

        // Check if user has an active subscription
        boolean hasActiveSubscription = stripeService.getSubscriptionStatus(firebaseUid);

        if (!hasActiveSubscription) {
            log.info("User {} attempted to access subscription-required endpoint without an active subscription", firebaseUid);
            throw new StripeInactiveSubscriptionException("Active subscription required");
        }

        // User has active subscription, proceed with the method execution
        return joinPoint.proceed();
    }
} 