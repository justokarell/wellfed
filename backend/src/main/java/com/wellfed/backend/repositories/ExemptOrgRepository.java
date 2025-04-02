package com.wellfed.backend.repositories;

import com.wellfed.backend.entities.ExemptOrgEntity;
import com.wellfed.backend.projections.ExemptOrgAutocompleteLookupProjection;
import com.wellfed.backend.projections.ExemptOrgFrontEndSingleProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ExemptOrgRepository extends JpaRepository<ExemptOrgEntity, Long> {

    @Query(value = """
            SELECT e.ein AS ein,
                   e.name AS name,
                   e.census_bureau_formatted_address AS address
            FROM exempt_organizations e
            WHERE e.ein LIKE (:ein)
              AND (
                  (e.is_well_fed_user = false) OR 
                  (e.is_well_fed_user = true AND e.currently_accepting_donations = true)
              )
            LIMIT 10
            """, nativeQuery = true)
    List<ExemptOrgAutocompleteLookupProjection> findByEinStartsWith(@Param("ein") String ein);

    @Query(value = """
            SELECT e.name as name,
                   e.census_bureau_formatted_address as address,
                   e.ein as ein
            FROM exempt_organizations e
            WHERE LOWER(e.name) LIKE LOWER(:name)
              AND e.state = :state
              AND e.census_bureau_formatted_address IS NOT NULL
              AND e.ntee_cd in ('B94', 'G12', 'K30', 'K31', 'K35', 'K36', 'L41', 'X19', 'X20', 'X21', 'X22', 'X30', 
                               'X40', 'X50', 'X70', 'X90', 'X99', 'Y40', 'Y41', 'Y42')
              AND (
                  (e.is_well_fed_user = false) OR 
                  (e.is_well_fed_user = true AND e.currently_accepting_donations = true)
              )
            LIMIT 20
            """, nativeQuery = true)
    List<ExemptOrgAutocompleteLookupProjection> findByStateAndNameStartsWith(
            @Param("state") String state,
            @Param("name") String name
    );

    // Aliases "AS" necessary to tie it back to its associated Projection method names
    @Query(value = """
            SELECT e.ein AS ein,
                   e.name AS name,
                   e.census_bureau_formatted_address AS address, -- Alias to match the projection field
                   e.ntee_cd AS nteeCd,
                   ST_X(e.coordinates) AS longitude,
                   ST_Y(e.coordinates) AS latitude,
                   e.is_well_fed_user AS isWellFedUser,
                   e.currently_accepting_donations AS currentlyAcceptingDonations,
                   e.donation_instructions AS donationInstructions,
                   e.availability_info AS availabilityInfo
            FROM exempt_organizations e
            WHERE e.coordinates IS NOT NULL
                  AND e.is_post_office = false
              AND e.deductibility = '1'
                  -- Parent & Teacher Groups (B), Food Programs, Food Banks & Pantries, Soup Kitchens, Meals on Wheels, (K), Homeless (L), Religious Institutions (X), Fraternities (Y)
                     AND e.ntee_cd in ('B94', 'G12', 'K30', 'K31', 'K35', 'K36', 'L41', 'X19', 'X20', 'X21', 'X22', 'X30', 'X40', 'X50', 'X70', 'X90', 'X99', 'Y40', 'Y41', 'Y42')
            ORDER BY ST_Distance(e.coordinates::geography,
                                 ST_SetSRID(ST_MakePoint(:longitude, :latitude), 4326)::geography)
            LIMIT 20
        """, nativeQuery = true)
    List<ExemptOrgFrontEndSingleProjection> findNearestOrganizations(
            @Param("longitude") double longitude,
            @Param("latitude") double latitude

    );

    @Query(value = """
        SELECT
         e.ein AS ein,
         e.name AS name,
         e.census_bureau_formatted_address AS address,
         e.ntee_cd AS nteeCd,
         ST_X(e.coordinates) AS longitude,
         ST_Y(e.coordinates) AS latitude,
         e.is_well_fed_user AS isWellFedUser,
         e.currently_accepting_donations AS currentlyAcceptingDonations,
         e.donation_instructions AS donationInstructions,
         e.availability_info AS availabilityInfo
         FROM
             exempt_organizations e
         WHERE
             e.coordinates IS NOT NULL
                 AND e.is_post_office = false
             AND e.coordinates && ST_MakeEnvelope(:west, :south, :east, :north, 4326)
             AND e.deductibility = '1'
                 -- Parent & Teacher Groups (B), Food Programs, Food Banks & Pantries, Soup Kitchens, Meals on Wheels, (K), Homeless (L), Religious Institutions (X), Fraternities (Y)
                     AND e.ntee_cd in ('B94', 'G12', 'K30', 'K31', 'K35', 'K36', 'L41', 'X19', 'X20', 'X21', 'X22', 'X30', 'X40', 'X50', 'X70', 'X90', 'X99', 'Y40', 'Y41', 'Y42');
        """, nativeQuery = true)
    List<ExemptOrgFrontEndSingleProjection> findOrganizationsInBounds(
        @Param("west") double west,
        @Param("south") double south,
        @Param("east") double east,
        @Param("north") double north
    );

    Optional<ExemptOrgEntity> findByEin(String ein);
}
