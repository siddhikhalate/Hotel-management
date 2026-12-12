package com.lakeSideHotel.service;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import com.lakeSideHotel.exception.InternalServerException;
import com.lakeSideHotel.exception.InvalidBookingRequestException;

@Service
public class CloudinaryImageStorageService implements ImageStorageService {

    private static final Logger logger = LoggerFactory.getLogger(CloudinaryImageStorageService.class);
    private static final long MAX_IMAGE_BYTES = 10L * 1024 * 1024; // 10 MB Cloudinary free-tier limit

    private final RestTemplate restTemplate;
    private final String cloudName;
    private final String apiKey;
    private final String apiSecret;
    private final String folder;

    public CloudinaryImageStorageService(
            @Value("${app.cloudinary.cloud-name:}") String cloudName,
            @Value("${app.cloudinary.api-key:}") String apiKey,
            @Value("${app.cloudinary.api-secret:}") String apiSecret,
            @Value("${app.cloudinary.folder:lakeside-hotel/rooms}") String folder) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(15000);
        factory.setReadTimeout(30000);
        this.restTemplate = new RestTemplate(factory);
        this.cloudName = cloudName.trim();
        this.apiKey = apiKey.trim();
        this.apiSecret = apiSecret.trim();
        this.folder = folder.trim();
    }

    @Override
    public boolean isConfigured() {
        return StringUtils.hasText(cloudName)
                && StringUtils.hasText(apiKey)
                && StringUtils.hasText(apiSecret);
    }

    @Override
    public String uploadImage(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new InvalidBookingRequestException("Image file must not be empty");
        }
        String contentType = file.getContentType();
        if (contentType == null || !contentType.toLowerCase().startsWith("image/")) {
            throw new InvalidBookingRequestException("Only image uploads (JPG, PNG, WebP) are supported");
        }
        if (file.getSize() > MAX_IMAGE_BYTES) {
            throw new InvalidBookingRequestException("Image file size exceeds the 10 MB Cloudinary free-tier limit");
        }
        if (!isConfigured()) {
            throw new InvalidBookingRequestException(
                    "Cloud image storage (Cloudinary) is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET or provide a photoUrl.");
        }

        long timestamp = Instant.now().getEpochSecond();
        String signature = generateSignature(timestamp);

        byte[] fileBytes;
        try {
            fileBytes = file.getBytes();
        } catch (IOException ex) {
            throw new InternalServerException("Failed to read uploaded image file");
        }

        String originalFilename = StringUtils.hasText(file.getOriginalFilename())
                ? file.getOriginalFilename()
                : "room-image.jpg";

        HttpHeaders fileHeaders = new HttpHeaders();
        fileHeaders.setContentType(MediaType.parseMediaType(contentType));
        ByteArrayResource fileResource = new ByteArrayResource(fileBytes) {
            @Override
            public String getFilename() {
                return originalFilename;
            }
        };

        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        body.add("file", new HttpEntity<>(fileResource, fileHeaders));
        body.add("api_key", apiKey);
        body.add("timestamp", String.valueOf(timestamp));
        body.add("folder", folder);
        body.add("signature", signature);

        HttpHeaders requestHeaders = new HttpHeaders();
        requestHeaders.setContentType(MediaType.MULTIPART_FORM_DATA);
        HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, requestHeaders);

        String uploadUrl = "https://api.cloudinary.com/v1_1/" + cloudName + "/image/upload";
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> response = restTemplate.postForObject(uploadUrl, requestEntity, Map.class);

            if (response == null || !response.containsKey("secure_url")) {
                logger.error("Unexpected response from Cloudinary upload endpoint: {}", response);
                throw new InternalServerException("Cloud image upload failed to return a URL");
            }

            return String.valueOf(response.get("secure_url"));
        } catch (RestClientResponseException ex) {
            logger.error("Cloudinary upload failed with status {} and body: {}",
                    ex.getStatusCode(), ex.getResponseBodyAsString());
            throw new InternalServerException("Cloud image upload failed (" + ex.getStatusCode() + ")");
        } catch (RestClientException ex) {
            logger.error("Cloudinary upload request failed: {}", ex.getMessage(), ex);
            throw new InternalServerException("Cloud image upload failed: " + ex.getMessage());
        }
    }

    private String generateSignature(long timestamp) {
        String payload = "folder=" + folder + "&timestamp=" + timestamp + apiSecret;
        try {
            MessageDigest sha1 = MessageDigest.getInstance("SHA-1");
            byte[] hash = sha1.digest(payload.getBytes(StandardCharsets.UTF_8));
            StringBuilder hex = new StringBuilder(hash.length * 2);
            for (byte b : hash) {
                hex.append(String.format("%02x", b));
            }
            return hex.toString();
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-1 algorithm unavailable", ex);
        }
    }
}
