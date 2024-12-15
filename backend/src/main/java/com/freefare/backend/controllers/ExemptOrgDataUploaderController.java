package com.freefare.backend.controllers;

import com.freefare.backend.services.ExemptOrgDataUploaderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/data-uploader")
public class ExemptOrgDataUploaderController {

    @Autowired
    private ExemptOrgDataUploaderService exemptOrgDataUploaderService;

    @PostMapping("/upload")
    public String uploadData() {
        try {
            exemptOrgDataUploaderService.importData();
            return "Data upload initiated successfully.";
        } catch (Exception e) {
            return "Failed to initiate data upload: " + e.getMessage();
        }
    }
}
