package com.freefare.backend.services;

import com.freefare.backend.exceptions.CustomRuntimeException;
import org.apache.pdfbox.pdmodel.font.FontInfo;
import org.apache.pdfbox.pdmodel.font.FontProvider;
import org.apache.pdfbox.pdmodel.font.PDFont;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import java.io.IOException;
import java.util.List;

public class CustomFontProvider extends FontProvider {
    private final PDType1Font helvetica;
    private final PDType1Font helveticaBold;

    public CustomFontProvider() throws Exception {
        try {
            this.helvetica = new PDType1Font(Standard14Fonts.FontName.HELVETICA);
            this.helveticaBold = new PDType1Font(Standard14Fonts.FontName.HELVETICA_BOLD);
        } catch (Exception e) {
            throw new CustomRuntimeException("Failed to initialize standard fonts");
        }
    }

    public PDFont getProvider(String postScriptName) throws IOException {
        // Return cached font instances
        switch (postScriptName) {
            case "Helvetica":
                return helvetica;
            case "Helvetica-Bold":
                return helveticaBold;
            default:
                return helvetica;
        }
    }

    @Override
    public String toDebugString() {
        return "CustomFontProvider[Helvetica, Helvetica-Bold]";
    }

    @Override
    public List<? extends FontInfo> getFontInfo() {
        return List.of();
    }
} 