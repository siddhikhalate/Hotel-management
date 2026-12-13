package com.lakeSideHotel.service;

import org.springframework.web.multipart.MultipartFile;

public interface ImageStorageService {

    String uploadImage(MultipartFile file);

    boolean isConfigured();
}
