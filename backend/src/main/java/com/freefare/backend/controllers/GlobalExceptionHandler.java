package com.freefare.backend.controllers;

import com.freefare.backend.exceptions.CustomRuntimeException;
import com.freefare.backend.exceptions.InvalidAddressException;
import com.freefare.backend.exceptions.UserAlreadyExistsException;
import com.freefare.backend.exceptions.UserNotFoundException;
import com.freefare.backend.exceptions.ExemptOrgNotFoundException;
import com.freefare.backend.exceptions.CustomIllegalArgumentException;
import com.freefare.backend.exceptions.CustomResourceNotFoundException;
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

    private record ErrorResponse(String message) {}
} 