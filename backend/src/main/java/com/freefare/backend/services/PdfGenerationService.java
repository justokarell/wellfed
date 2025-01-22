package com.freefare.backend.services;

import com.freefare.backend.entities.DonationEventEntity;
import com.freefare.backend.entities.DonationItemEntity;
import com.freefare.backend.entities.ExemptOrgEntity;
import com.freefare.backend.exceptions.CustomRuntimeException;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType0Font;
import org.springframework.stereotype.Service;
import lombok.extern.slf4j.Slf4j;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.io.ByteArrayInputStream;
import java.util.List;

@Service
@Slf4j
public class PdfGenerationService {

    private static final String SIGNATURE_FONT_PATH = "/fonts/DancingScript-Regular.ttf";
    private static final String HELVETICA_FONT_PATH = "/fonts/Helvetica.ttf";
    private static final String HELVETICA_BOLD_FONT_PATH = "/fonts/Helvetica-Bold.ttf";
    
    private final byte[] signatureFontBytes;
    private final byte[] helveticaFontBytes;
    private final byte[] helveticaBoldFontBytes;

    private static final float PAGE_MARGIN = 50;
    private static final float LEADING = 15f;
    private static final float MIN_Y_POSITION = 50f; // Minimum space at bottom of page

    public PdfGenerationService() {
        // Load fonts once during service creation
        try {
            this.signatureFontBytes = getClass().getResourceAsStream(SIGNATURE_FONT_PATH).readAllBytes();
            this.helveticaFontBytes = getClass().getResourceAsStream(HELVETICA_FONT_PATH).readAllBytes();
            this.helveticaBoldFontBytes = getClass().getResourceAsStream(HELVETICA_BOLD_FONT_PATH).readAllBytes();
        } catch (IOException e) {
            throw new CustomRuntimeException("Failed to load required fonts: " + e.getMessage());
        }
    }

    private void addWrappedText(PDPageContentStream contentStream, String text, float x, float y,
                                PDType0Font font, int fontSize, float width) throws IOException {
        String[] words = text.split(" ");
        StringBuilder line = new StringBuilder();

        contentStream.beginText();
        contentStream.setFont(font, fontSize);
        contentStream.newLineAtOffset(x, y);

        for (String word : words) {
            float size = fontSize * font.getStringWidth(line + word + " ") / 1000;
            if (size > width) {
                contentStream.showText(line.toString());
                contentStream.newLineAtOffset(0, -15);
                line = new StringBuilder(word + " ");
            } else {
                line.append(word).append(" ");
            }
        }
        if (line.length() > 0) {
            contentStream.showText(line.toString());
        }
        contentStream.endText();
    }

    private float calculateTextHeight(String text, float width) {
        String[] words = text.split(" ");
        StringBuilder line = new StringBuilder();
        int lines = 1;

        for (String word : words) {
            if (line.length() + word.length() + 1 > width / 6) { // Rough estimate
                lines++;
                line = new StringBuilder(word + " ");
            } else {
                line.append(word).append(" ");
            }
        }
        return lines * 15;
    }

    private String formatDateTime(ZonedDateTime dateTime, String timeZone) {
        return dateTime
                .withZoneSameInstant(ZoneId.of(timeZone))
                .format(DateTimeFormatter.ofPattern("MMMM d, yyyy 'at' h:mm a z"));
    }

    private String formatAddress(ExemptOrgEntity org) {
        if (org.getCensusBureauFormattedAddress() != null) {
            return org.getCensusBureauFormattedAddress();
        }

        return String.format("%s, %s, %s %s",
                org.getStreet(),
                org.getCity(),
                org.getState(),
                org.getZip()
        );
    }

    private void drawTable(PDPageContentStream contentStream, float y, float margin, float width, 
            List<DonationItemEntity> items, PDType0Font headerFont, PDType0Font bodyFont) throws IOException {
        
        float[] columnWidths = {0.4f * width, 0.2f * width, 0.2f * width, 0.2f * width};
        float rowHeight = 20f;
        float tableWidth = width;
        float tableHeight = (items.size() + 1) * rowHeight;
        float currentY = y;

        // Draw outer rectangle for the entire table
        contentStream.setLineWidth(0.5f);
        contentStream.addRect(margin, y - tableHeight, tableWidth, tableHeight);
        contentStream.stroke();

        // Draw header background for all columns
        contentStream.setNonStrokingColor(0.9f, 0.9f, 0.9f);
        contentStream.addRect(margin, currentY - rowHeight, tableWidth, rowHeight);
        contentStream.fill();
        contentStream.setNonStrokingColor(0, 0, 0);

        // Draw header text
        float currentX = margin;
        String[] headers = {"Item Description", "Quantity", "Unit Cost", "Total"};
        for (int i = 0; i < headers.length; i++) {
            contentStream.beginText();
            contentStream.setFont(headerFont, 12);
            contentStream.newLineAtOffset(currentX + 5, currentY - 15);
            contentStream.showText(headers[i]);
            contentStream.endText();
            currentX += columnWidths[i];
        }

        // Draw data rows
        currentY -= rowHeight;
        for (DonationItemEntity item : items) {
            currentX = margin;
            
            // Draw row data
            contentStream.beginText();
            contentStream.setFont(bodyFont, 12);
            contentStream.newLineAtOffset(currentX + 5, currentY - 15);
            contentStream.showText(item.getItemName());
            contentStream.endText();

            currentX += columnWidths[0];
            contentStream.beginText();
            contentStream.setFont(bodyFont, 12);
            contentStream.newLineAtOffset(currentX + 5, currentY - 15);
            contentStream.showText(String.valueOf(item.getQuantity()));
            contentStream.endText();

            currentX += columnWidths[1];
            contentStream.beginText();
            contentStream.setFont(bodyFont, 12);
            contentStream.newLineAtOffset(currentX + 5, currentY - 15);
            contentStream.showText(String.format("$%.2f", item.getUnitCostAtDonation()));
            contentStream.endText();

            currentX += columnWidths[2];
            contentStream.beginText();
            contentStream.setFont(bodyFont, 12);
            contentStream.newLineAtOffset(currentX + 5, currentY - 15);
            contentStream.showText(String.format("$%.2f", 
                item.getUnitCostAtDonation().multiply(BigDecimal.valueOf(item.getQuantity()))));
            contentStream.endText();

            currentY -= rowHeight;
        }

        // Draw table grid
        contentStream.setLineWidth(0.5f);
        
        // Draw vertical lines
        currentX = margin;
        for (int i = 0; i <= columnWidths.length; i++) {
            contentStream.moveTo(currentX, y);
            contentStream.lineTo(currentX, y - tableHeight);
            currentX += (i < columnWidths.length ? columnWidths[i] : 0);
        }

        // Draw horizontal lines
        currentY = y;
        for (int i = 0; i <= items.size() + 1; i++) {
            contentStream.moveTo(margin, currentY);
            contentStream.lineTo(margin + tableWidth, currentY);
            currentY -= rowHeight;
        }
        
        contentStream.stroke();
    }

    private void addTitle(PdfPageState pageState, PDType0Font helveticaBold) throws IOException {
        PDPageContentStream contentStream = pageState.getContentStream();
        float pageWidth = pageState.getCurrentPage().getMediaBox().getWidth();
        
        contentStream.beginText();
        contentStream.setFont(helveticaBold, 20);
        float titleWidth = helveticaBold.getStringWidth("Donation Receipt") / 1000 * 20;
        float titleX = (pageWidth - titleWidth) / 2;
        contentStream.newLineAtOffset(titleX, pageState.getYPosition());
        contentStream.showText("Donation Receipt");
        contentStream.endText();
        
        pageState.decreaseYPosition(LEADING * 2);
    }

    private void addDonationDate(PdfPageState pageState, PDType0Font helvetica, PDType0Font helveticaBold, 
            DonationEventEntity donation) throws IOException {
        PDPageContentStream contentStream = pageState.getContentStream();
        
        contentStream.beginText();
        contentStream.setFont(helveticaBold, 14);
        contentStream.newLineAtOffset(PdfPageState.PAGE_MARGIN, pageState.getYPosition());
        contentStream.showText("Donation Date: ");
        float dateWidth = helveticaBold.getStringWidth("Donation Date: ") / 1000 * 14;
        contentStream.setFont(helvetica, 12);
        contentStream.newLineAtOffset(dateWidth, 0);
        contentStream.showText(formatDateTime(donation.getDonationDate(), ZoneId.systemDefault().getId()));
        contentStream.endText();
        
        pageState.decreaseYPosition(LEADING * 2);
    }

    private void addDonorDetails(PdfPageState pageState, PDType0Font helvetica, PDType0Font helveticaBold,
            DonationEventEntity donation) throws IOException {
        PDPageContentStream contentStream = pageState.getContentStream();
        
        contentStream.beginText();
        contentStream.setFont(helveticaBold, 14);
        contentStream.newLineAtOffset(PdfPageState.PAGE_MARGIN, pageState.getYPosition());
        contentStream.showText("Donor Organization");
        contentStream.endText();
        pageState.decreaseYPosition(LEADING);

        contentStream.beginText();
        contentStream.setFont(helvetica, 12);
        contentStream.newLineAtOffset(PdfPageState.PAGE_MARGIN, pageState.getYPosition());
        contentStream.showText(donation.getUser().getDisplayName());
        contentStream.endText();
        pageState.decreaseYPosition(LEADING * 2);
    }

    private void addRecipientDetails(PdfPageState pageState, PDType0Font helvetica, PDType0Font helveticaBold,
            ExemptOrgEntity org) throws IOException {
        PDPageContentStream contentStream = pageState.getContentStream();
        
        contentStream.beginText();
        contentStream.setFont(helveticaBold, 14);
        contentStream.newLineAtOffset(PdfPageState.PAGE_MARGIN, pageState.getYPosition());
        contentStream.showText("Recipient Organization");
        contentStream.endText();
        pageState.decreaseYPosition(LEADING);

        contentStream.beginText();
        contentStream.setFont(helvetica, 12);
        contentStream.newLineAtOffset(PdfPageState.PAGE_MARGIN, pageState.getYPosition());
        contentStream.showText(org.getName());
        contentStream.endText();
        pageState.decreaseYPosition(LEADING);

        contentStream.beginText();
        contentStream.newLineAtOffset(PdfPageState.PAGE_MARGIN, pageState.getYPosition());
        contentStream.showText("EIN: " + org.getEin());
        contentStream.endText();
        pageState.decreaseYPosition(LEADING);

        contentStream.beginText();
        contentStream.newLineAtOffset(PdfPageState.PAGE_MARGIN, pageState.getYPosition());
        contentStream.showText(formatAddress(org));
        contentStream.endText();
        pageState.decreaseYPosition(LEADING * 2);
    }

    private void addDonatedItemsTable(PdfPageState pageState, PDType0Font helvetica, PDType0Font helveticaBold,
            List<DonationItemEntity> items) throws IOException {
        PDPageContentStream contentStream = pageState.getContentStream();
        
        contentStream.beginText();
        contentStream.setFont(helveticaBold, 14);
        contentStream.newLineAtOffset(PdfPageState.PAGE_MARGIN, pageState.getYPosition());
        contentStream.showText("Donated Items");
        contentStream.endText();
        pageState.decreaseYPosition(LEADING);

        // Calculate table height and check for page break
        float tableHeight = (items.size() + 1) * 20;
        pageState.checkAndCreateNewPage(tableHeight + 100); // 100 for safety margin

        drawTable(contentStream, pageState.getYPosition(), PdfPageState.PAGE_MARGIN, 
            pageState.getCurrentPage().getMediaBox().getWidth() - 2 * PdfPageState.PAGE_MARGIN,
            items, helveticaBold, helvetica);
        
        pageState.decreaseYPosition((items.size() + 1) * 20 + LEADING);
    }

    private void addTotalValue(PdfPageState pageState, PDType0Font helvetica, PDType0Font helveticaBold, BigDecimal totalValue) 
            throws IOException {
        PDPageContentStream contentStream = pageState.getContentStream();
        
        // Add total value
        contentStream.beginText();
        contentStream.setFont(helveticaBold, 12);
        contentStream.newLineAtOffset(PdfPageState.PAGE_MARGIN, pageState.getYPosition());
        contentStream.showText("Total Donation Value: $" + totalValue.toString());
        contentStream.endText();
        pageState.decreaseYPosition(LEADING);

        // Add footnote in smaller gray text
        contentStream.beginText();
        contentStream.setFont(helvetica, 8);
        contentStream.setNonStrokingColor(0.4f, 0.4f, 0.4f); // Gray color
        contentStream.newLineAtOffset(PdfPageState.PAGE_MARGIN, pageState.getYPosition());
        contentStream.showText("* Please refer to the notice at the bottom regarding the nature of these values");
        contentStream.endText();
        contentStream.setNonStrokingColor(0, 0, 0); // Reset to black
        pageState.decreaseYPosition(LEADING * 2);
    }

    private void addFoodDonationAgreement(PdfPageState pageState, PDType0Font helvetica, PDType0Font helveticaBold) 
            throws IOException {
        PDPageContentStream contentStream = pageState.getContentStream();
        float pageWidth = pageState.getCurrentPage().getMediaBox().getWidth();

        // Calculate required space for title and intro text
        float requiredSpace = LEADING * 6; // Space for title, spacing, and intro text
        
        // Only create new page if there isn't enough space for at least the title and intro
        pageState.checkAndCreateNewPage(requiredSpace);
        contentStream = pageState.getContentStream();

        // Add title
        contentStream.beginText();
        contentStream.setFont(helveticaBold, 14);
        contentStream.newLineAtOffset(PdfPageState.PAGE_MARGIN, pageState.getYPosition());
        contentStream.showText("Food Donation Agreement");
        contentStream.endText();
        pageState.decreaseYPosition(LEADING * 2);

        // Add introduction text with extra spacing
        addWrappedText(contentStream, 
            "If this donation includes food items, both the Donor Organization (stated above) and the Recipient Organization (stated above) agree to the following:", 
            PdfPageState.PAGE_MARGIN, pageState.getYPosition(), helvetica, 12, pageWidth - 2 * PdfPageState.PAGE_MARGIN);
        pageState.decreaseYPosition(calculateTextHeight("If this donation includes food items...", 
            pageWidth - 2 * PdfPageState.PAGE_MARGIN) + LEADING * 2);

        // Add clauses...
        addAgreementClauses(pageState, helvetica, helveticaBold);
    }

    private void addAgreementClauses(PdfPageState pageState, PDType0Font helvetica, PDType0Font helveticaBold) 
            throws IOException {
        String[][] clauses = {
            {"1. Food Donation Standards:",
                "a) The Donor certifies that the donated items are apparently wholesome food, meaning food that complies with all quality and labeling standards required by federal, state, and local laws and regulations.",
                "b) Food may still qualify as apparently wholesome even if it is not marketable due to factors like appearance, age, freshness, grade, size, surplus, or similar conditions."
            },
            {"2. Intended Use of Donated Food:",
                "a) The Recipient agrees to use the donated food exclusively to assist individuals in need, including the ill, needy, or infants.",
                "b) The donated food must be used in a manner consistent with the Recipient's organizational mission and exempt purpose under applicable laws."
            },
            {"3. Restrictions on Sale or Transfer:",
                "a) The Recipient agrees not to sell, exchange, or otherwise transfer the donated food for money, property, or services.",
                "b) The Recipient will ensure that all uses of the donated food comply with this requirement."
            },
            {"4. Recipient's Certification:",
                "a) The Recipient certifies that it is a nonprofit organization (not a private nonoperating foundation) as recognized under federal tax law.",
                "b) The Recipient agrees to adhere to all applicable regulations governing nonprofit organizations in relation to food donations."
            },
            {"5. Food Safety Assurance:",
                "a) The Donor warrants that the donated food complies with the requirements of the Federal Food, Drug, and Cosmetic Act and other applicable food safety laws at the time of transfer.",
                "b) The Donor further affirms that the food met these standards for at least 180 days prior to the date of transfer, to the best of their knowledge."
            },
            {"6. Limitation of Liability:",
                "a) Both parties acknowledge and agree that this donation is being made in good faith under the protections provided by the Bill Emerson Good Samaritan Food Donation Act or other applicable food donation liability laws.",
                "b) To the extent allowed by law, neither the Donor nor the Recipient shall be held liable for harm or damages arising from the consumption or use of donated food, provided they acted in good faith and with no gross negligence or intentional misconduct."
            },
            {"7. General Compliance:",
                "a) Both the Donor and the Recipient agree to comply with all applicable federal, state, and local laws and regulations governing food donations and nonprofit organizations."
            }
        };

        float pageWidth = pageState.getCurrentPage().getMediaBox().getWidth();
        PDPageContentStream contentStream = pageState.getContentStream();

        // Add each clause with its sub-points
        for (String[] clause : clauses) {
            // Check if we need a new page for this clause
            float clauseHeight = LEADING * (clause.length + 1); // Rough estimate
            pageState.checkAndCreateNewPage(clauseHeight + 20);

            contentStream = pageState.getContentStream(); // Get current content stream after potential page break
            
            contentStream.beginText();
            contentStream.setFont(helveticaBold, 12);
            contentStream.newLineAtOffset(PAGE_MARGIN, pageState.getYPosition());
            contentStream.showText(clause[0]);  // Clause title
            contentStream.endText();
            pageState.decreaseYPosition(LEADING);

            // Add sub-points
            for (int i = 1; i < clause.length; i++) {
                addWrappedText(contentStream, clause[i], PAGE_MARGIN + 15, pageState.getYPosition(), 
                    helvetica, 12, pageWidth - 2 * PAGE_MARGIN - 15);
                pageState.decreaseYPosition(calculateTextHeight(clause[i], 
                    pageWidth - 2 * PAGE_MARGIN - 15) + LEADING);
            }
            pageState.decreaseYPosition(LEADING);  // Extra space between clauses
        }
    }

    private void addDisclaimer(PdfPageState pageState, PDType0Font helvetica, PDType0Font helveticaBold) 
            throws IOException {
        PDPageContentStream contentStream = pageState.getContentStream();
        float pageWidth = pageState.getCurrentPage().getMediaBox().getWidth();

        pageState.decreaseYPosition(LEADING);
        contentStream.beginText();
        contentStream.setFont(helveticaBold, 12);
        contentStream.newLineAtOffset(PAGE_MARGIN, pageState.getYPosition());
        contentStream.showText("NOTICE:");
        contentStream.endText();
        pageState.decreaseYPosition(LEADING);

        String disclaimer = "The unit costs, total value per item, and total value of the entire donation specified herein " +
            "are solely provided by the Donor Organization and represent estimated fair market values and/or basis costs at the time of donation. " +
            "These values are necessary for the Donor Organization's accounting records and they do not constitute or represent any monetary " +
            "exchange between the Donor Organization and the Recipient Organization. No cash or monetary compensation has been or will be provided to the " +
            "Recipient Organization unless explicitly stated as \"cash\" or equivalent terminology in the itemized list above.";

        addWrappedText(contentStream, disclaimer, PAGE_MARGIN, pageState.getYPosition(), helvetica, 12, 
            pageWidth - 2 * PAGE_MARGIN);
        pageState.decreaseYPosition(calculateTextHeight(disclaimer, pageWidth - 2 * PAGE_MARGIN) + LEADING * 2);
    }

    private void addSignatureSection(PdfPageState pageState, PDType0Font helvetica, PDType0Font helveticaBold, 
            PDType0Font dancingScript, String signature, DonationEventEntity donation) throws IOException {
        PDPageContentStream contentStream = pageState.getContentStream();

        // Check if we need a new page for signature section
        pageState.checkAndCreateNewPage(100); // Space needed for signature section
        contentStream = pageState.getContentStream(); // Get updated content stream if page changed

        contentStream.beginText();
        contentStream.setFont(helveticaBold, 14);
        contentStream.newLineAtOffset(PAGE_MARGIN, pageState.getYPosition());
        contentStream.showText("Signature");
        contentStream.endText();
        pageState.decreaseYPosition(LEADING * 2);

        // Add signature
        contentStream.beginText();
        contentStream.setFont(dancingScript, 24);
        contentStream.newLineAtOffset(PAGE_MARGIN, pageState.getYPosition());
        contentStream.showText(signature);
        contentStream.endText();
        pageState.decreaseYPosition(LEADING * 3); // Increased spacing after signature

        // Add timestamps
        addTimestamps(pageState, helvetica, donation);
    }

    private void addTimestamps(PdfPageState pageState, PDType0Font helvetica, DonationEventEntity donation) 
            throws IOException {
        PDPageContentStream contentStream = pageState.getContentStream();

        // Add receipt generation timestamp
        contentStream.beginText();
        contentStream.setFont(helvetica, 10);
        contentStream.newLineAtOffset(PAGE_MARGIN, pageState.getYPosition());
        contentStream.showText("Receipt Generated on: " + 
            DateTimeFormatter.ofPattern("MMMM d, yyyy 'at' h:mm a z")
                .format(donation.getReceiptFormGeneratedAt()
                    .atZone(ZoneId.systemDefault())));
        contentStream.endText();
        pageState.decreaseYPosition(LEADING);

        // Add verification timestamp
        contentStream.beginText();
        contentStream.setFont(helvetica, 10);
        contentStream.newLineAtOffset(PAGE_MARGIN, pageState.getYPosition());
        contentStream.showText("Receipt Validated on: " + 
            DateTimeFormatter.ofPattern("MMMM d, yyyy 'at' h:mm a z")
                .format(donation.getVerifiedAt()
                    .atZone(ZoneId.systemDefault())));
        contentStream.endText();
    }

    public byte[] generateSignedPdf(DonationEventEntity donation, String signature) {
        try (PDDocument document = new PDDocument()) {
            PdfPageState pageState = new PdfPageState(document);
            
            // Load fonts for this document
            PDType0Font helvetica = PDType0Font.load(document, new ByteArrayInputStream(helveticaFontBytes));
            PDType0Font helveticaBold = PDType0Font.load(document, new ByteArrayInputStream(helveticaBoldFontBytes));
            PDType0Font dancingScript = PDType0Font.load(document, new ByteArrayInputStream(signatureFontBytes));

            // Add content sections with page break checks
            addTitle(pageState, helveticaBold);
            addDonationDate(pageState, helvetica, helveticaBold, donation);
            addDonorDetails(pageState, helvetica, helveticaBold, donation);
            addRecipientDetails(pageState, helvetica, helveticaBold, donation.getExemptOrg());
            addDonatedItemsTable(pageState, helvetica, helveticaBold, donation.getDonationItems());
            addTotalValue(pageState, helvetica, helveticaBold, donation.getTotalValue());
            addFoodDonationAgreement(pageState, helvetica, helveticaBold);
            addDisclaimer(pageState, helvetica, helveticaBold);
            addSignatureSection(pageState, helvetica, helveticaBold, dancingScript, signature, donation);

            pageState.close();
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            document.save(baos);
            return baos.toByteArray();
        } catch (IOException e) {
            throw new CustomRuntimeException("Failed to generate PDF: " + e.getMessage());
        }
    }
}
