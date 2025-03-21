package com.wellfed.backend.controllers;

import com.wellfed.backend.exceptions.CustomRuntimeException;
import com.wellfed.backend.exceptions.InvalidAddressException;
import com.wellfed.backend.exceptions.StripeInactiveSubscriptionException;
import com.wellfed.backend.exceptions.UserAlreadyExistsException;
import com.wellfed.backend.exceptions.UserNotFoundException;
import com.wellfed.backend.exceptions.ExemptOrgNotFoundException;
import com.wellfed.backend.exceptions.CustomIllegalArgumentException;
import com.wellfed.backend.exceptions.CustomResourceNotFoundException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;

@ControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(InvalidAddressException.class)
    public ResponseEntity<?> handleInvalidAddressException(InvalidAddressException e) {
        return ResponseEntity.unprocessableEntity()
            .body(new ErrorResponse(e.getMessage()));
    }

    @ExceptionHandler(UserAlreadyExistsException.class)
    public ResponseEntity<?> handleUserAlreadyExistsException(UserAlreadyExistsException e) {
        return ResponseEntity
            .status(HttpStatus.CONFLICT)
            .body(new ErrorResponse(e.getMessage()));
    }

    @ExceptionHandler(UserNotFoundException.class)
    public ResponseEntity<?> handleUserNotFoundException(UserNotFoundException e) {
        return ResponseEntity
            .status(HttpStatus.NOT_FOUND)
            .body(new ErrorResponse(e.getMessage()));
    }

    @ExceptionHandler(ExemptOrgNotFoundException.class)
    public ResponseEntity<?> handleExemptOrgNotFoundException(ExemptOrgNotFoundException e) {
        return ResponseEntity
            .status(HttpStatus.NOT_FOUND)
            .body(new ErrorResponse(e.getMessage()));
    }

    @ExceptionHandler(CustomIllegalArgumentException.class)
    public ResponseEntity<?> handleIllegalAmountException(CustomIllegalArgumentException e) {
        return ResponseEntity
            .status(HttpStatus.BAD_REQUEST)
            .body(new ErrorResponse(e.getMessage()));
    }

    @ExceptionHandler(CustomResourceNotFoundException.class)
    public ResponseEntity<?> handleResourceNotFoundException(CustomResourceNotFoundException e) {
        return ResponseEntity
            .status(HttpStatus.NOT_FOUND)
            .body(new ErrorResponse(e.getMessage()));
    }

    @ExceptionHandler(CustomRuntimeException.class)
    public ResponseEntity<?> handleRuntimeException(CustomRuntimeException e) {
        return ResponseEntity
            .status(HttpStatus.INTERNAL_SERVER_ERROR)
            .body(new ErrorResponse(e.getMessage()));
    }

    @ExceptionHandler(StripeInactiveSubscriptionException.class)
    public ResponseEntity<?> handleInactiveSubscription(StripeInactiveSubscriptionException e) {
        return ResponseEntity
                .status(HttpStatus.PAYMENT_REQUIRED)
                .body(new ErrorResponse(e.getMessage()));
    }

    private record ErrorResponse(String message) {}
} 