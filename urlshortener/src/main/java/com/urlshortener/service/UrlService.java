package com.urlshortener.service;

import com.urlshortener.dto.UrlRequest;
import com.urlshortener.dto.UrlResponse;
import com.urlshortener.entity.UrlEntity;
import com.urlshortener.repository.UrlRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.Optional;

@Service
public class UrlService {

    private static final String CHARACTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    private static final int CODE_LENGTH = 7;
    private final SecureRandom random = new SecureRandom();

    private final UrlRepository urlRepository;

    @Value("${app.base-url}")
    private String baseUrl;

    public UrlService(UrlRepository urlRepository) {
        this.urlRepository = urlRepository;
    }

    @Transactional
    public UrlResponse shortenUrl(UrlRequest request) {
        // Return existing short URL if the original URL was already shortened
        Optional<UrlEntity> existing = urlRepository.findByOriginalUrl(request.getOriginalUrl());
        if (existing.isPresent()) {
            return mapToResponse(existing.get());
        }

        String shortCode = generateUniqueShortCode();

        UrlEntity entity = UrlEntity.builder()
                .originalUrl(request.getOriginalUrl())
                .shortCode(shortCode)
                .build();

        UrlEntity saved = urlRepository.save(entity);
        return mapToResponse(saved);
    }

    @Transactional
    public String getOriginalUrl(String shortCode) {
        UrlEntity entity = urlRepository.findByShortCode(shortCode)
                .orElseThrow(() -> new RuntimeException("Short URL not found: " + shortCode));

        // Increment click count
        entity.setClickCount(entity.getClickCount() + 1);
        urlRepository.save(entity);

        return entity.getOriginalUrl();
    }

    public UrlResponse getStats(String shortCode) {
        UrlEntity entity = urlRepository.findByShortCode(shortCode)
                .orElseThrow(() -> new RuntimeException("Short URL not found: " + shortCode));
        return mapToResponse(entity);
    }

    // --- Private helpers ---

    private String generateUniqueShortCode() {
        String code;
        do {
            code = generateShortCode();
        } while (urlRepository.findByShortCode(code).isPresent());
        return code;
    }

    private String generateShortCode() {
        StringBuilder sb = new StringBuilder(CODE_LENGTH);
        for (int i = 0; i < CODE_LENGTH; i++) {
            sb.append(CHARACTERS.charAt(random.nextInt(CHARACTERS.length())));
        }
        return sb.toString();
    }

    private UrlResponse mapToResponse(UrlEntity entity) {
        return UrlResponse.builder()
                .originalUrl(entity.getOriginalUrl())
                .shortUrl(baseUrl + "/" + entity.getShortCode())
                .shortCode(entity.getShortCode())
                .clickCount(entity.getClickCount())
                .createdAt(entity.getCreatedAt())
                .build();
    }
}