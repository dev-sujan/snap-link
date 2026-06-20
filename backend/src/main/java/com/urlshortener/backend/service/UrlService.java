package com.urlshortener.backend.service;

import com.urlshortener.backend.Base62Encoder;
import com.urlshortener.backend.model.UrlMapping;
import com.urlshortener.backend.repository.UrlRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class UrlService {

    private final UrlRepository urlRepository;

    @Autowired
    public UrlService(UrlRepository urlRepository) {
        this.urlRepository = urlRepository;
    }

    @Transactional
    public UrlMapping shortenUrl(String originalUrl, Integer ttlDays) {
        LocalDateTime expiresAt = null;
        if (ttlDays != null && ttlDays > 0) {
            expiresAt = LocalDateTime.now().plusDays(ttlDays);
        }

        UrlMapping mapping = new UrlMapping(originalUrl, expiresAt);
        // Save first to get the auto-increment ID (which starts at 916132832 due to schema.sql)
        mapping = urlRepository.save(mapping);

        // Convert the generated ID to Base62
        String shortCode = Base62Encoder.encode(mapping.getId());
        mapping.setShortCode(shortCode);

        // Save again with the computed shortCode
        return urlRepository.save(mapping);
    }

    @Transactional
    public Optional<String> getOriginalUrlAndLogClick(String shortCode) {
        Optional<UrlMapping> mappingOpt = urlRepository.findByShortCode(shortCode);
        if (mappingOpt.isEmpty()) {
            return Optional.empty();
        }

        UrlMapping mapping = mappingOpt.get();
        // Check for expiration
        if (mapping.getExpiresAt() != null && mapping.getExpiresAt().isBefore(LocalDateTime.now())) {
            // Delete expired mapping
            urlRepository.delete(mapping);
            return Optional.empty();
        }

        // Increment clicks
        mapping.setClickCount(mapping.getClickCount() + 1);
        urlRepository.save(mapping);

        return Optional.of(mapping.getOriginalUrl());
    }

    public Optional<UrlMapping> getAnalytics(String shortCode) {
        return urlRepository.findByShortCode(shortCode);
    }

    public List<UrlMapping> getAllUrls() {
        return urlRepository.findAll();
    }
}
