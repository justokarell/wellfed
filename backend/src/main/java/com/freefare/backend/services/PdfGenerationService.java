package com.freefare.backend.services;

import com.freefare.backend.entities.DonationEventEntity;
import com.freefare.backend.entities.DonationItemEntity;
import com.freefare.backend.entities.ExemptOrgEntity;
import com.freefare.backend.exceptions.CustomResourceNotFoundException;
import com.freefare.backend.repositories.DonationEventRepository;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;

@Service
public class PdfGenerationService {

    private static final String PDF_STORAGE_PATH = "backend/src/main/resources/donationEventPdfs/";

    @Autowired
    private DonationEventRepository donationEventRepository;

    protected void generateDonationPdf(DonationEventEntity donation, String timeZone) {

        try {
            // Create directory if it doesn't exist
            Files.createDirectories(Paths.get(PDF_STORAGE_PATH));

            String pdfPath = PDF_STORAGE_PATH + donation.getExtId() + ".pdf";
            PDDocument document = new PDDocument();
            PDPage page = new PDPage();
            document.addPage(page);

            PDPageContentStream contentStream = new PDPageContentStream(document, page);

            // Set fonts
            PDType1Font titleFont = new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD);
            PDType1Font bodyFont = new PDType1Font(Standard14Fonts.FontName.HELVETICA);

            float margin = 50;
            float yPosition = page.getMediaBox().getHeight() - margin;
            float leading = 15f;

            // Title
            contentStream.beginText();
            contentStream.setFont(titleFont, 20);
            contentStream.newLineAtOffset(margin, yPosition);
            contentStream.showText("Donation Receipt");
            contentStream.endText();
            yPosition -= leading * 2;

            // Donation Date
            contentStream.beginText();
            contentStream.setFont(bodyFont, 12);
            contentStream.newLineAtOffset(margin, yPosition);
            contentStream.showText("Donation Date: " + formatDateTime(donation.getDonationDate(), timeZone));
            contentStream.endText();
            yPosition -= leading * 2;

            // Organization Details
            ExemptOrgEntity org = donation.getExemptOrg();
            contentStream.beginText();
            contentStream.setFont(titleFont, 14);
            contentStream.newLineAtOffset(margin, yPosition);
            contentStream.showText("Recipient Organization");
            contentStream.endText();
            yPosition -= leading;

            contentStream.beginText();
            contentStream.setFont(bodyFont, 12);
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

            // Donated Items
            contentStream.beginText();
            contentStream.setFont(titleFont, 14);
            contentStream.newLineAtOffset(margin, yPosition);
            contentStream.showText("Donated Items");
            contentStream.endText();
            yPosition -= leading;

            for (DonationItemEntity item : donation.getDonationItems()) {
                contentStream.beginText();
                contentStream.setFont(bodyFont, 12);
                contentStream.newLineAtOffset(margin + 15, yPosition);
                contentStream.showText(String.format("• %s - Quantity: %d, Unit Cost: $%.2f, Total: $%.2f",
                        item.getItemName(),
                        item.getQuantity(),
                        item.getUnitCostAtDonation(),
                        item.getUnitCostAtDonation().multiply(BigDecimal.valueOf(item.getQuantity()))
                ));
                contentStream.endText();
                yPosition -= leading;
            }
            yPosition -= leading;

            // Total Value
            contentStream.beginText();
            contentStream.setFont(bodyFont, 12);
            contentStream.newLineAtOffset(margin, yPosition);
            contentStream.showText("Total Donation Value: $" + donation.getTotalValue().toString());
            contentStream.endText();
            yPosition -= leading * 2;

            // Food Donation Agreement
            contentStream.beginText();
            contentStream.setFont(titleFont, 14);
            contentStream.newLineAtOffset(margin, yPosition);
            contentStream.showText("Food Donation Agreement");
            contentStream.endText();
            yPosition -= leading;

            // Add the food donation clauses
            String[] clauses = {
                    "If this donation includes food items, both parties agree to the following:",
                    "1. You made a contribution of apparently wholesome food from your trade or business. " +
                            "Apparently wholesome food is food intended for human consumption that meets all quality and labeling standards " +
                            "imposed by federal, state, and local laws and regulations even though the food may not be readily marketable due to " +
                            "appearance, age, freshness, grade, size, surplus, or other conditions.",
                    "2. The food is to be used only for the care of the ill, the needy, or infants.",
                    "3. The use of the food is related to the organization's exempt purpose or function.",
                    "4. The organization doesn't transfer the food for money, other property, or services.",
                    "5. The donee organization complies with statements 2, 3, and 4.",
                    "6. The organization isn't a private nonoperating foundation.",
                    "7. The food satisfies any applicable requirements of the Federal Food, Drug, and Cosmetic Act and regulations " +
                            "on the date of transfer and for the previous 180 days."
            };

            for (String clause : clauses) {
                addWrappedText(contentStream, clause, margin, yPosition, bodyFont, 12, page.getMediaBox().getWidth() - 2 * margin);
                yPosition -= calculateTextHeight(clause, page.getMediaBox().getWidth() - 2 * margin) + leading;
            }

            contentStream.close();
            document.save(pdfPath);
            document.close();

            // Update donation entity with PDF path
//            donation.setPdfPath(pdfPath);
            donationEventRepository.save(donation);

        } catch (IOException e) {
            throw new RuntimeException("Failed to generate donation PDF", e);
        }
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
}
