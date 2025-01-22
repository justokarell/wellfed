package com.freefare.backend.services;

import com.freefare.backend.entities.DonationEventEntity;
import com.freefare.backend.entities.DonationItemEntity;
import com.freefare.backend.entities.ExemptOrgEntity;
import com.freefare.backend.exceptions.CustomRuntimeException;
import jakarta.annotation.PostConstruct;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import org.apache.pdfbox.pdmodel.font.PDType0Font;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.springframework.stereotype.Service;
import lombok.extern.slf4j.Slf4j;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.math.BigDecimal;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.io.ByteArrayInputStream;
import java.util.List;

@Service
@Slf4j
public class PdfGenerationService {

    // Try multiple font paths in case one fails
    private static final String[] SIGNATURE_FONT_PATHS = {
        "/fonts/DancingScript-Regular.ttf",
        "/fonts/Pacifico-Regular.ttf",  // Fallback font
        "/fonts/GreatVibes-Regular.ttf" // Another fallback
    };
    
    private byte[] signatureFontBytes;
    private String loadedFontPath;

    @PostConstruct
    public void init() {
        // Try each font until one works
        for (String fontPath : SIGNATURE_FONT_PATHS) {
            try {
                System.setProperty("org.apache.pdfbox.fontcache.skip", "true");
                System.setProperty("pdfbox.fontcache.disabled", "true");
                System.setProperty("org.apache.pdfbox.rendering.UsePureJavaCMYKConversion", "true");
                System.setProperty("pdfbox.fontcache.neverRebuild", "true");

                try (InputStream is = getClass().getResourceAsStream(fontPath)) {
                    if (is == null) {
                        log.warn("Font file not found: {}", fontPath);
                        continue;
                    }

                    byte[] fontBytes = is.readAllBytes();
                    if (fontBytes.length == 0) {
                        log.warn("Font file is empty: {}", fontPath);
                        continue;
                    }

                    // Validate the font
                    try (PDDocument tempDoc = new PDDocument()) {
                        PDType0Font.load(tempDoc, new ByteArrayInputStream(fontBytes));
                        // If we get here, the font loaded successfully
                        this.signatureFontBytes = fontBytes;
                        this.loadedFontPath = fontPath;
                        log.info("Successfully loaded font: {} ({} bytes)", fontPath, fontBytes.length);
                        return;
                    }
                }
            } catch (IOException e) {
                log.warn("Failed to load font {}: {}", fontPath, e.getMessage());
            }
        }
        
        // If we get here, none of the fonts worked
        throw new CustomRuntimeException("Failed to load any signature fonts");
    }

    private void addWrappedText(PDPageContentStream contentStream, String text, float x, float y,
                                PDType1Font font, int fontSize, float width) throws IOException {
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
            List<DonationItemEntity> items, PDType1Font headerFont, PDType1Font bodyFont) throws IOException {
        
        float[] columnWidths = {0.4f * width, 0.2f * width, 0.2f * width, 0.2f * width};
        float rowHeight = 20f;
        float tableWidth = width - 2 * margin;
        float tableHeight = (items.size() + 1) * rowHeight; // +1 for header
        float currentY = y;

        // Draw outer rectangle for the entire table
        contentStream.setLineWidth(0.5f);
        contentStream.addRect(margin, y - tableHeight, tableWidth, tableHeight);
        contentStream.stroke();

        // Draw header background for all columns
        contentStream.setNonStrokingColor(0.9f, 0.9f, 0.9f); // Header gray
        contentStream.addRect(margin, currentY - rowHeight, tableWidth, rowHeight);
        contentStream.fill();
        contentStream.setNonStrokingColor(0, 0, 0); // Reset to black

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
            if (i < columnWidths.length) {
                currentX += columnWidths[i];
            }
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

    public byte[] generateSignedPdf(DonationEventEntity donation, String signature) {
        try (PDDocument document = new PDDocument()) {
            PDPage page = new PDPage(PDRectangle.A4);
            document.addPage(page);

            // Create font provider
            CustomFontProvider fontProvider = null;
            try {
                fontProvider = new CustomFontProvider();
            } catch (Exception e) {
                throw new CustomRuntimeException("Failed to initialize standard fonts");
            }

            // Load only the fonts we need
            PDType1Font helvetica = (PDType1Font) fontProvider.getProvider("Helvetica");
            PDType1Font helveticaBold = (PDType1Font) fontProvider.getProvider("Helvetica-Bold");
            
            // Load Dancing Script for this document
            PDType0Font dancingScript = PDType0Font.load(document, new ByteArrayInputStream(signatureFontBytes));

            PDPageContentStream contentStream = new PDPageContentStream(document, page);

            // Use these fonts instead of loading them repeatedly
            float margin = 50;
            float yPosition = page.getMediaBox().getHeight() - margin;
            float leading = 15f;

            // Title (Centered)
            contentStream.beginText();
            contentStream.setFont(helveticaBold, 20);
            float titleWidth = helveticaBold.getStringWidth("Donation Receipt") / 1000 * 20;
            float titleX = (page.getMediaBox().getWidth() - titleWidth) / 2;
            contentStream.newLineAtOffset(titleX, yPosition);
            contentStream.showText("Donation Receipt");
            contentStream.endText();
            yPosition -= leading * 2;

            // Donation Date
            contentStream.beginText();
            contentStream.setFont(helveticaBold, 14);
            contentStream.newLineAtOffset(margin, yPosition);
            contentStream.showText("Donation Date: ");
            float dateWidth = helveticaBold.getStringWidth("Donation Date: ") / 1000 * 14;
            contentStream.setFont(helvetica, 12);
            contentStream.newLineAtOffset(dateWidth, 0);
            contentStream.showText(formatDateTime(donation.getDonationDate(), ZoneId.systemDefault().getId()));
            contentStream.endText();
            yPosition -= leading * 2;

            // Donor Organization Details
            contentStream.beginText();
            contentStream.setFont(helveticaBold, 14);
            contentStream.newLineAtOffset(margin, yPosition);
            contentStream.showText("Donor Organization");
            contentStream.endText();
            yPosition -= leading;

            contentStream.beginText();
            contentStream.setFont(helvetica, 12);
            contentStream.newLineAtOffset(margin, yPosition);
            contentStream.showText(donation.getUser().getDisplayName());
            contentStream.endText();
            yPosition -= leading * 2;

            // Organization Details (Recipient)
            ExemptOrgEntity org = donation.getExemptOrg();
            contentStream.beginText();
            contentStream.setFont(helveticaBold, 14);
            contentStream.newLineAtOffset(margin, yPosition);
            contentStream.showText("Recipient Organization");
            contentStream.endText();
            yPosition -= leading;

            contentStream.beginText();
            contentStream.setFont(helvetica, 12);
            contentStream.newLineAtOffset(margin, yPosition);
            contentStream.showText(org.getName());
            contentStream.endText();
            yPosition -= leading;

            contentStream.beginText();
            contentStream.newLineAtOffset(margin, yPosition);
            contentStream.showText("EIN: " + org.getEin());
            contentStream.endText();
            yPosition -= leading;

            contentStream.beginText();
            contentStream.newLineAtOffset(margin, yPosition);
            contentStream.showText(formatAddress(org));
            contentStream.endText();
            yPosition -= leading * 2;

            // Draw items table
            contentStream.beginText();
            contentStream.setFont(helveticaBold, 14);
            contentStream.newLineAtOffset(margin, yPosition);
            contentStream.showText("Donated Items");
            contentStream.endText();
            yPosition -= leading;

            drawTable(contentStream, yPosition, margin, page.getMediaBox().getWidth() - 2 * margin, 
                donation.getDonationItems(), helveticaBold, helvetica);
            
            // Update yPosition to account for table height
            yPosition -= (donation.getDonationItems().size() + 1) * 20 + leading;

            // Total Value
            contentStream.beginText();
            contentStream.setFont(helveticaBold, 12);
            contentStream.newLineAtOffset(margin, yPosition);
            contentStream.showText("Total Donation Value: $" + donation.getTotalValue().toString());
            contentStream.endText();
            yPosition -= leading * 2;

            // Food Donation Agreement clauses
            contentStream.beginText();
            contentStream.setFont(helveticaBold, 14);
            contentStream.newLineAtOffset(margin, yPosition);
            contentStream.showText("Food Donation Agreement");
            contentStream.endText();
            yPosition -= leading;

            // Add introduction text
            addWrappedText(contentStream, 
                "If this donation includes food items, both the Donor Organization and the Recipient Organization agree to the following:", 
                margin, yPosition, helvetica, 12, page.getMediaBox().getWidth() - 2 * margin);
            yPosition -= calculateTextHeight("If this donation includes food items...", page.getMediaBox().getWidth() - 2 * margin) + leading;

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

            // Add each clause with its sub-points
            for (String[] clause : clauses) {
                contentStream.beginText();
                contentStream.setFont(helveticaBold, 12);
                contentStream.newLineAtOffset(margin, yPosition);
                contentStream.showText(clause[0]);  // Clause title
                contentStream.endText();
                yPosition -= leading;

                // Add sub-points
                for (int i = 1; i < clause.length; i++) {
                    addWrappedText(contentStream, clause[i], margin + 15, yPosition, helvetica, 12, 
                        page.getMediaBox().getWidth() - 2 * margin - 15);
                    yPosition -= calculateTextHeight(clause[i], page.getMediaBox().getWidth() - 2 * margin - 15) + leading;
                }
                yPosition -= leading;  // Extra space between clauses
            }

            // Add the disclaimer
            yPosition -= leading;
            contentStream.beginText();
            contentStream.setFont(helveticaBold, 12);
            contentStream.newLineAtOffset(margin, yPosition);
            contentStream.showText("NOTICE:");
            contentStream.endText();
            yPosition -= leading;

            String disclaimer = "The unit costs, total value per item, and total value of the entire donation specified herein " +
                "are solely provided by the Donor Organization and represent estimated fair market values and/or basis costs at the time of donation. " +
                "These values are necessary for the Donor Organization's accounting records and they do not constitute or represent any monetary " +
                "exchange between the Donor Organization and the Recipient Organization. No cash or monetary compensation has been or will be provided to the " +
                "Recipient Organization unless explicitly stated as \"cash\" or equivalent terminology in the itemized list above.";

            addWrappedText(contentStream, disclaimer, margin, yPosition, helvetica, 12, 
                page.getMediaBox().getWidth() - 2 * margin);
            yPosition -= calculateTextHeight(disclaimer, page.getMediaBox().getWidth() - 2 * margin) + leading * 2;

            // Signature section
            yPosition -= leading * 2;
            contentStream.beginText();
            contentStream.setFont(helveticaBold, 14);
            contentStream.newLineAtOffset(margin, yPosition);
            contentStream.showText("Verification");
            contentStream.endText();
            yPosition -= leading * 2;

            // Add signature
            contentStream.beginText();
            contentStream.setFont(dancingScript, 24);
            contentStream.newLineAtOffset(margin, yPosition);
            contentStream.showText(signature);
            contentStream.endText();
            yPosition -= leading * 2;

            // Add receipt generation timestamp
            contentStream.beginText();
            contentStream.setFont(helvetica, 10);
            contentStream.newLineAtOffset(margin, yPosition);
            contentStream.showText("Receipt Generated on: " + 
                DateTimeFormatter.ofPattern("MMMM d, yyyy 'at' h:mm a z")
                    .format(donation.getReceiptFormGeneratedAt()
                        .atZone(ZoneId.systemDefault())));
            contentStream.endText();
            yPosition -= leading;

            // Add verification timestamp
            contentStream.beginText();
            contentStream.setFont(helvetica, 10);
            contentStream.newLineAtOffset(margin, yPosition);
            contentStream.showText("Receipt Validated on: " + 
                DateTimeFormatter.ofPattern("MMMM d, yyyy 'at' h:mm a z")
                    .format(donation.getVerifiedAt()
                        .atZone(ZoneId.systemDefault())));
            contentStream.endText();

            contentStream.close();

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            document.save(baos);
            return baos.toByteArray();
        } catch (IOException e) {
            throw new CustomRuntimeException("Failed to generate PDF");
        }
    }
}
