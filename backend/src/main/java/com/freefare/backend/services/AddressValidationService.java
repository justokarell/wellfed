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

    public record GeocodingResult(BigDecimal latitude, BigDecimal longitude, String street, String city, String state, String zip) {}

    public GeocodingResult validateAndGeocode(String street, String city, String state, String zip) {
        JsonNode addressMatch = getAddressMatch(street, city, state, zip);
        if (addressMatch == null) {
            throw new InvalidAddressException("Unable to validate address");
        }

        JsonNode coordinates = addressMatch.get("coordinates");
        BigDecimal longitude = new BigDecimal(coordinates.get("x").asText());
        BigDecimal latitude = new BigDecimal(coordinates.get("y").asText());

        String[] addressParts = addressMatch.get("matchedAddress").asText().split(",");
        String validatedStreet = addressParts[0].trim();
        String validatedCity = addressParts[1].trim();
        String validatedState = addressParts[2].trim();
        String validatedZip = addressParts[3].trim();

        return new GeocodingResult(latitude, longitude, validatedStreet, validatedCity, validatedState, validatedZip);
    }

    private JsonNode getAddressMatch(String street, String city, String state, String zip) {
        String uri = UriComponentsBuilder.fromUriString(GEOCODING_URL)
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
            // Parse the JSON response from the geocoding service
            JsonNode jsonResponse = objectMapper.readTree(response);
            LevenshteinDistance levenshtein = new LevenshteinDistance();

            // Extract the result node from the response
            JsonNode resultNode = Optional.ofNullable(jsonResponse)
                    .map(r -> r.get("result"))
                    .orElse(null);

            // Return null if no result node is found
            if (resultNode == null) {
                return null;
            }

            // Get the list of address matches
            JsonNode addressMatches = resultNode.get("addressMatches");
            if (addressMatches == null || addressMatches.isEmpty()) {
                return null;
            }

            // Initialize variables to find the best match based on Levenshtein distance
            JsonNode bestMatch = addressMatches.get(0);
            int bestScore = Integer.MAX_VALUE;

            // Iterate over each match to find the most similar address
            for (JsonNode match : addressMatches) {
                String matchedAddress = match.get("matchedAddress").asText();
                int score = levenshtein.apply(street + city + state + zip, matchedAddress);
                if (score < bestScore) {
                    bestScore = score;
                    bestMatch = match;
                }
            }
            // Return the best match found
            return bestMatch;
        } catch (Exception e) {
            // Handle any exceptions that occur during parsing
            throw new RuntimeException("Failed to parse address validation response", e);
        }
    }
}
