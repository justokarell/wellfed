package com.freefare.backend.services;

import com.freefare.backend.entities.ExemptOrganizationEntity;
import com.opencsv.CSVReader;
import com.opencsv.exceptions.CsvValidationException;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.FileReader;
import java.io.IOException;
import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

@Service
public class ExemptOrgDataUploader {
    private static final Logger logger = LoggerFactory.getLogger(ExemptOrgDataUploader.class);
    private static final int BATCH_SIZE = 10000;

    @PersistenceContext
    private EntityManager entityManager;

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
            // Initialize a variable to hold each record from the CSV.
            String[] record;
            // Counter to keep track of the number of processed records.
            int count = 0;

            // Iterate over each record in the CSV file.
            while ((record = reader.readNext()) != null) {
                ExemptOrganizationEntity org = createExemptOrg(record, headerMap);
                entityManager.persist(org);

                // Flush and clear the EntityManager every BATCH_SIZE records to manage memory.
                if (++count % BATCH_SIZE == 0) {
                    entityManager.flush();
                    entityManager.clear();
                    logger.info("Processed {} records", count);
                }
            }
            
            // Final flush and clear to ensure all records are persisted.
            entityManager.flush();
            entityManager.clear();
            logger.info("Import completed. Total records processed: {}", count); // Log the total number of processed records.
            
        } catch (IOException | CsvValidationException e) {
            logger.error("Error processing CSV file: ", e); // Log any errors encountered during processing.
            throw new RuntimeException("Failed to process CSV file", e);
        }
    }

    private ExemptOrganizationEntity createExemptOrg(String[] record, Map<String, Integer> headerMap) {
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
        org.setLatitude(Double.parseDouble(record[headerMap.get("LATITUDE")]));
        org.setLongitude(Double.parseDouble(record[headerMap.get("LONGITUDE")]));
        
        return org;
    }

    // Parses a date string in the format 'yyyyMM' into a Date object.
    private Date parseDate(String dateStr) {
        if (dateStr == null || dateStr.trim().isEmpty() || dateStr.equals("0")) {
            return null;
        }
        
        try {
            SimpleDateFormat sdf = new SimpleDateFormat("yyyyMM");
            return sdf.parse(dateStr);
        } catch (ParseException e) {
            logger.warn("Failed to parse date: {}", dateStr);
            return null;
        }
    }
}
