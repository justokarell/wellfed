package com.freefare.backend.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.freefare.backend.exceptions.InvalidAddressException;
import org.apache.commons.text.similarity.LevenshteinDistance;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.util.UriComponentsBuilder;

import java.math.BigDecimal;
import java.util.Optional;

@Service
public class AddressValidationService {

    private static final String GEOCODING_URL = "https://geocoding.geo.census.gov/geocoder/locations/address";
    private final WebClient webClient;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public AddressValidationService(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder.build();
    }

    public record GeocodingResult(BigDecimal latitude, BigDecimal longitude) {}

    public GeocodingResult validateAndGeocode(String street, String city, String state, String zip) {
        JsonNode addressMatch = getAddressMatch(street, city, state, zip);
        if (addressMatch == null) {
            throw new InvalidAddressException("Unable to validate address");
        }

        JsonNode coordinates = addressMatch.get("coordinates");
        BigDecimal longitude = new BigDecimal(coordinates.get("x").asText());
        BigDecimal latitude = new BigDecimal(coordinates.get("y").asText());

        return new GeocodingResult(latitude, longitude);
    }

    private JsonNode getAddressMatch(String street, String city, String state, String zip) {
        String uri = UriComponentsBuilder.fromHttpUrl(GEOCODING_URL)
                .queryParam("street", street)
                .queryParam("city", city)
                .queryParam("state", state)
                .queryParam("zip", zip)
                .queryParam("benchmark", "4")
                .queryParam("format", "json")
                .toUriString();

        String response = webClient.get()
                .uri(uri)
                .retrieve()
                .bodyToMono(String.class)
                .block(); // Blocking call for simplicity in a synchronous service

        try {
            JsonNode jsonResponse = objectMapper.readTree(response);
            LevenshteinDistance levenshtein = new LevenshteinDistance();
            return Optional.ofNullable(jsonResponse)
                    .map(r -> r.get("result"))
                    .map(r -> r.get("addressMatches"))
                    .filter(matches -> !matches.isEmpty())
                    .map(matches -> {
                        JsonNode bestMatch = matches.get(0);
                        int bestScore = Integer.MAX_VALUE;

                        for (JsonNode match : matches) {
                            String matchedAddress = match.get("matchedAddress").asText();
                            int score = levenshtein.apply(street + city + state + zip, matchedAddress);
                            if (score < bestScore) {
                                bestScore = score;
                                bestMatch = match;
                            }
                        }
                        return bestMatch;
                    })
                    .orElse(null);
        } catch (Exception e) {
            throw new RuntimeException("Failed to parse address validation response", e);
        }
    }
}
