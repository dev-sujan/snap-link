package com.urlshortener.backend.controller;

import com.urlshortener.backend.model.UrlMapping;
import com.urlshortener.backend.service.UrlService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@CrossOrigin(origins = "*")
public class UrlController {

    private final UrlService urlService;

    @Autowired
    public UrlController(UrlService urlService) {
        this.urlService = urlService;
    }

    @PostMapping("/api/shorten")
    public ResponseEntity<Map<String, Object>> shortenUrl(@RequestBody Map<String, Object> request) {
        String originalUrl = (String) request.get("originalUrl");
        Integer ttlDays = (Integer) request.get("ttlDays");

        if (originalUrl == null || originalUrl.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "URL to shorten is required"));
        }

        // Add protocol if missing
        if (!originalUrl.startsWith("http://") && !originalUrl.startsWith("https://")) {
            originalUrl = "http://" + originalUrl;
        }

        UrlMapping mapping = urlService.shortenUrl(originalUrl, ttlDays);
        
        Map<String, Object> response = new HashMap<>();
        response.put("id", mapping.getId());
        response.put("originalUrl", mapping.getOriginalUrl());
        response.put("shortCode", mapping.getShortCode());
        response.put("createdAt", mapping.getCreatedAt());
        response.put("expiresAt", mapping.getExpiresAt());
        response.put("clickCount", mapping.getClickCount());

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{shortCode}")
    public ResponseEntity<Void> redirectToOriginalUrl(@PathVariable String shortCode) {
        Optional<String> originalUrlOpt = urlService.getOriginalUrlAndLogClick(shortCode);

        if (originalUrlOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }

        HttpHeaders headers = new HttpHeaders();
        headers.setLocation(URI.create(originalUrlOpt.get()));
        return new ResponseEntity<>(headers, HttpStatus.FOUND); // HTTP 302 Found
    }

    @GetMapping("/api/analytics/{shortCode}")
    public ResponseEntity<UrlMapping> getUrlAnalytics(@PathVariable String shortCode) {
        Optional<UrlMapping> mappingOpt = urlService.getAnalytics(shortCode);
        return mappingOpt.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/api/urls")
    public ResponseEntity<List<UrlMapping>> getAllUrls() {
        List<UrlMapping> urls = urlService.getAllUrls();
        return ResponseEntity.ok(urls);
    }
}
