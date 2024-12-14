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

@Service
public class ExemptOrgDataUploader {
    private static final Logger logger = LoggerFactory.getLogger(ExemptOrgDataUploader.class);
    private static final int BATCH_SIZE = 10000;

    @PersistenceContext
    private EntityManager entityManager;

    @Value("${exempt.org.csv.path}")
    private String csvFilePath;

    @Transactional
    public void importData() {
        try (CSVReader reader = new CSVReader(new FileReader(csvFilePath))) {
            String[] headers = reader.readNext(); // Skip header row
            String[] record;
            int count = 0;

            while ((record = reader.readNext()) != null) {
                ExemptOrganizationEntity org = createExemptOrg(record);
                entityManager.persist(org);

                if (++count % BATCH_SIZE == 0) {
                    entityManager.flush();
                    entityManager.clear();
                    logger.info("Processed {} records", count);
                }
            }
            
            entityManager.flush();
            entityManager.clear();
            logger.info("Import completed. Total records processed: {}", count);
            
        } catch (IOException | CsvValidationException e) {
            logger.error("Error processing CSV file: ", e);
            throw new RuntimeException("Failed to process CSV file", e);
        }
    }

    private ExemptOrganizationEntity createExemptOrg(String[] record) {
        ExemptOrganizationEntity org = new ExemptOrganizationEntity();
        
        org.setEin(record[0]);
        org.setName(record[1]);
        org.setIco(record[2]);
        org.setStreet(record[3]);
        org.setCity(record[4]);
        org.setState(record[5]);
        org.setZip(record[6]);
        org.setGroupExemptionNumber(record[7]);
        org.setSubsection(record[8]);
        org.setAffiliation(record[9]);
        org.setClassification(record[10]);
        org.setRuling(parseDate(record[11]));
        org.setDeductibility(record[12]);
        org.setFoundation(record[13]);
        org.setActivity(record[14]);
        org.setOrganization(record[15]);
        org.setStatus(record[16]);
        org.setTaxPeriod(record[17]);
        org.setAssetCd(record[18]);
        org.setIncomeCd(record[19]);
        org.setFilingReqCd(record[20]);
        org.setPfFilingReqCd(record[21]);
        org.setAcctPd(record[22]);
        org.setAssetAmt(record[23]);
        org.setIncomeAmt(record[24]);
        org.setRevenueAmt(record[25]);
        org.setNteeCd(record[26]);
        org.setSortName(record[27]);
        
        // Set default values for latitude/longitude if not available
        org.setLatitude(0.0);
        org.setLongitude(0.0);
        
        return org;
    }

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
