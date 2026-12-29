package org.java.life.smarthome.service;

import org.java.life.smarthome.domain.response.UploadImageResponse;
import org.springframework.web.multipart.MultipartFile;

/**
 * 阿里云 OSS 对象存储服务接口。
 */
public interface OssStorageService {

    /**
     * 流式直传已通过校验的 MultipartFile 至阿里云 OSS V2，按媒体类型与年月日目录归档返回公网 URL。
     */
    UploadImageResponse uploadMedia(MultipartFile file);
}
