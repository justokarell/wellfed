package com.freefare.backend.services;

import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.common.PDRectangle;
import java.io.IOException;

public class PdfPageState {
    private PDDocument document;
    private PDPage currentPage;
    private PDPageContentStream contentStream;
    private float yPosition;
    
    public static final float PAGE_MARGIN = 50;
    private static final float MIN_Y_POSITION = 50f;

    public PdfPageState(PDDocument document) throws IOException {
        this.document = document;
        createNewPage();
    }

    public void createNewPage() throws IOException {
        // Close existing content stream if it exists
        if (contentStream != null) {
            contentStream.close();
        }

        // Create new page
        currentPage = new PDPage(PDRectangle.A4);
        document.addPage(currentPage);
        contentStream = new PDPageContentStream(document, currentPage);
        yPosition = currentPage.getMediaBox().getHeight() - PAGE_MARGIN;
    }

    public boolean needsNewPage(float requiredSpace) {
        return yPosition - requiredSpace < MIN_Y_POSITION;
    }

    public void checkAndCreateNewPage(float requiredSpace) throws IOException {
        if (needsNewPage(requiredSpace)) {
            createNewPage();
        }
    }

    public PDPage getCurrentPage() {
        return currentPage;
    }

    public PDPageContentStream getContentStream() {
        return contentStream;
    }

    public float getYPosition() {
        return yPosition;
    }

//    public void setYPosition(float yPosition) {
//        this.yPosition = yPosition;
//    }

    public void decreaseYPosition(float amount) {
        this.yPosition -= amount;
    }

    public void close() throws IOException {
        if (contentStream != null) {
            contentStream.close();
        }
    }
} 