package com.wellfed.backend.dtosToFrontend;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StripeCheckoutResponseDTO {
    private String url;
    private String message;
    private Boolean alreadySubscribed;
}
