package com.freefare.backend.services;

import com.freefare.backend.entities.ExemptOrganizationEntity;
import com.freefare.backend.repositories.ExemptOrganizationRepository;
import com.opencsv.CSVReader;
import com.opencsv.exceptions.CsvValidationException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.BatchPreparedStatementSetter;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.sql.PreparedStatement;
import java.sql.SQLException;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.Point;
import org.apache.commons.lang3.StringUtils;
import java.sql.Timestamp;
import java.util.UUID;
import org.springframework.transaction.annotation.Transactional;

import java.io.FileReader;
import java.io.IOException;
import java.util.ArrayList;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@Slf4j
public class ExemptOrgDataUploaderService {
    private static final int BATCH_SIZE = 10000;

    @Autowired
    private ExemptOrganizationRepository exemptOrganizationRepository;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Value("${exempt.org.csv.path}")
    private String csvFilePath;

    // This method handles the import of data from a CSV file into the database.
    // It uses batch processing to efficiently handle large datasets.
    @Transactional
    public void importData() {
        // Initialize CSVReader to read the CSV file specified by the csvFilePath.
        try (CSVReader reader = new CSVReader(new FileReader(csvFilePath))) {
            String[] headers = reader.readNext();
            Map<String, Integer> headerMap = new HashMap<>();
            for (int i = 0; i < headers.length; i++) {
                headerMap.put(headers[i], i);
            }
            // Initialize a variable to hold each record from the CSV and a list for batch processing.
            String[] record;
            List<ExemptOrganizationEntity> batchList = new ArrayList<>();
            int count = 0;

            // Iterate over each record in the CSV file.
            while ((record = reader.readNext()) != null) {
                try {
                    ExemptOrganizationEntity org = createExemptOrg(record, headerMap, count);
                    batchList.add(org);

                    if (batchList.size() == BATCH_SIZE) {
                        batchInsert(batchList);
                        batchList.clear();
                    }
                } catch (Exception e) {
                    log.error("Error processing record at row {}: {}", count + 1, e.getMessage());
                }

                // Log progress every BATCH_SIZE records.
                if (++count % BATCH_SIZE == 0) {
                    log.info("Processed {} records", count);
                }
            }
            if (!batchList.isEmpty()) {
                batchInsert(batchList);
            }
            log.info("Import completed. Total records processed: {}", count);
            
        } catch (IOException | CsvValidationException e) {
            log.error("Error processing CSV file: ", e); // Log any errors encountered during processing.
            throw new RuntimeException("Failed to process CSV file", e);
        }
    }

    private void batchInsert(List<ExemptOrganizationEntity> batchList) {
        String sql = "INSERT INTO exempt_organizations (ext_id, created_at, updated_at, ein, name, ico, street, city, state, zip, group_exemption_number, " +
                "subsection, affiliation, classification, ruling, deductibility, foundation, activity, organization, " +
                "status, tax_period, asset_cd, income_cd, filing_req_cd, pf_filing_req_cd, acct_pd, asset_amt, " +
                "income_amt, revenue_amt, ntee_cd, sort_name, census_bureau_formatted_address, coordinates) " +
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

        jdbcTemplate.batchUpdate(sql, new BatchPreparedStatementSetter() {
            @Override
            public void setValues(PreparedStatement ps, int i) throws SQLException {
                ExemptOrganizationEntity org = batchList.get(i);
                ps.setObject(1, UUID.randomUUID());
                ps.setTimestamp(2, new Timestamp(System.currentTimeMillis()));
                ps.setTimestamp(3, new Timestamp(System.currentTimeMillis()));
                ps.setString(4, org.getEin());
                ps.setString(5, org.getName());
                ps.setString(6, org.getIco());
                ps.setString(7, org.getStreet());
                ps.setString(8, org.getCity());
                ps.setString(9, org.getState());
                ps.setString(10, org.getZip());
                ps.setString(11, org.getGroupExemptionNumber());
                ps.setString(12, org.getSubsection());
                ps.setString(13, org.getAffiliation());
                ps.setString(14, org.getClassification());
                ps.setObject(15, org.getRuling());
                ps.setString(16, org.getDeductibility());
                ps.setString(17, org.getFoundation());
                ps.setString(18, org.getActivity());
                ps.setString(19, org.getOrganization());
                ps.setString(20, org.getStatus());
                ps.setString(21, org.getTaxPeriod());
                ps.setString(22, org.getAssetCd());
                ps.setString(23, org.getIncomeCd());
                ps.setString(24, org.getFilingReqCd());
                ps.setString(25, org.getPfFilingReqCd());
                ps.setString(26, org.getAcctPd());
                ps.setString(27, org.getAssetAmt());
                ps.setString(28, org.getIncomeAmt());
                ps.setString(29, org.getRevenueAmt());
                ps.setString(30, org.getNteeCd());
                ps.setString(31, org.getSortName());
                ps.setString(32, org.getCensusBureauFormattedAddress());
                ps.setObject(33, org.getCoordinates());

            }

            @Override
            public int getBatchSize() {
                return batchList.size();
            }
        });
    }

    private ExemptOrganizationEntity createExemptOrg(String[] record, Map<String, Integer> headerMap, Integer rowNumber) {
        ExemptOrganizationEntity org = new ExemptOrganizationEntity();
        
        org.setEin(record[headerMap.get("EIN")]);
        org.setName(record[headerMap.get("NAME")]);
        org.setIco(record[headerMap.get("ICO")]);
        org.setStreet(record[headerMap.get("STREET")]);
        org.setCity(record[headerMap.get("CITY")]);
        org.setState(record[headerMap.get("STATE")]);
        org.setZip(record[headerMap.get("ZIP")]);
        org.setGroupExemptionNumber(record[headerMap.get("GROUP_EXEMPTION_NUMBER")]);
        org.setSubsection(record[headerMap.get("SUBSECTION")]);
        org.setAffiliation(record[headerMap.get("AFFILIATION")]);
        org.setClassification(record[headerMap.get("CLASSIFICATION")]);
        org.setRuling(parseDate(record[headerMap.get("RULING")]));
        org.setDeductibility(record[headerMap.get("DEDUCTIBILITY")]);
        org.setFoundation(record[headerMap.get("FOUNDATION")]);
        org.setActivity(record[headerMap.get("ACTIVITY")]);
        org.setOrganization(record[headerMap.get("ORGANIZATION")]);
        org.setStatus(record[headerMap.get("STATUS")]);
        org.setTaxPeriod(record[headerMap.get("TAX_PERIOD")]);
        org.setAssetCd(record[headerMap.get("ASSET_CD")]);
        org.setIncomeCd(record[headerMap.get("INCOME_CD")]);
        org.setFilingReqCd(record[headerMap.get("FILING_REQ_CD")]);
        org.setPfFilingReqCd(record[headerMap.get("PF_FILING_REQ_CD")]);
        org.setAcctPd(record[headerMap.get("ACCT_PD")]);
        org.setAssetAmt(record[headerMap.get("ASSET_AMT")]);
        org.setIncomeAmt(record[headerMap.get("INCOME_AMT")]);
        org.setRevenueAmt(record[headerMap.get("REVENUE_AMT")]);
        org.setNteeCd(record[headerMap.get("NTEE_CD")]);
        org.setSortName(record[headerMap.get("SORT_NAME")]);
        org.setCensusBureauFormattedAddress(record[headerMap.get("CENSUS_BUREAU_FORMATTED_ADDRESS")]);
        org.setCoordinates(parseCoordinates(record, headerMap, "COORDINATES", rowNumber));
        
        return org;
    }

    // Parses a date string in the format 'yyyyMM' into a LocalDate object.
    private LocalDate parseDate(String dateStr) {
        if (dateStr == null || dateStr.trim().isEmpty() || dateStr.equals("0")) {
            return null;
        }
        
        try {
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("uuuuMMdd");
            return LocalDate.parse(dateStr + "01", formatter);
        } catch (Exception e) {
            log.warn("Failed to parse date: {}. Error: {}", dateStr, e.getMessage());
            return null;
        }
    }

    private BigDecimal parseBigDecimal(String[] record, Map<String, Integer> headerMap, String columnName, Integer rowNumber) {
        try {
            String valueStr = record[headerMap.get(columnName)];
            if (StringUtils.isNotBlank(valueStr)) {
                return new BigDecimal(valueStr);
            } else {
                return null;
            }
        } catch (NumberFormatException e) {
            log.error("Error processing {} at row {}: {}", columnName, rowNumber + 1, e.getMessage());
            throw e;
        }
    }
    private Point parseCoordinates(String[] record, Map<String, Integer> headerMap, String columnName, Integer rowNumber) {
        try {
            String valueStr = record[headerMap.get(columnName)];
            if (StringUtils.isNotBlank(valueStr)) {
                String[] parts = valueStr.split(",");
                double longitude = Double.parseDouble(parts[0].trim());
                double latitude = Double.parseDouble(parts[1].trim());
                GeometryFactory geometryFactory = new GeometryFactory();
                return geometryFactory.createPoint(new Coordinate(longitude, latitude));
            } else {
                return null;
            }
        } catch (Exception e) {
            log.error("Error processing {} at row {}: {}", columnName, rowNumber + 1, e.getMessage());
            throw new RuntimeException("Failed to parse coordinates", e);
        }
    }
}
