package com.freefare.backend.dtos;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class BoundingBoxDTO {
    private Double west;
    private Double south;
    private Double east;
    private Double north;
}
