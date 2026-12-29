package org.java.life.smarthome.service.impl;

import com.aliyun.sdk.service.oss2.OSSClient;
import com.aliyun.sdk.service.oss2.models.PutObjectRequest;
import com.aliyun.sdk.service.oss2.transport.BinaryData;
import org.java.life.smarthome.domain.response.UploadImageResponse;
import org.java.life.smarthome.properties.AliyunOssProperties;
import org.java.life.smarthome.service.OssStorageService;
import org.java.life.smarthome.utils.IdGenerateUtils;
import org.springframework.retry.annotation.Backoff;
import org.springframework.retry.annotation.Retryable;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Map;

/**
 * 阿里云 OSS Java SDK V2 对象存储服务：直接注入 OSSClient Bean 流式直传 MultipartFile。
 */
@Service
public class OssStorageServiceImpl implements OssStorageService {

    private static final Map<String, String> CONTENT_TYPE_EXTENSIONS = Map.of(
            "image/png", "png",
            "image/jpeg", "jpg",
            "image/jpg", "jpg",
            "image/webp", "webp",
            "image/svg+xml", "svg",
            "video/mp4", "mp4",
            "video/webm", "webm"
    );
    private static final DateTimeFormatter DATE_PATH_FMT = DateTimeFormatter.ofPattern("yyyy/MM/dd");

    private final AliyunOssProperties props;
    private final OSSClient ossClient;

    public OssStorageServiceImpl(AliyunOssProperties props, OSSClient ossClient) {
        this.props = props;
        this.ossClient = ossClient;
    }

    /**
     * 流式直传已通过校验的 MultipartFile 至阿里云 OSS V2，按日期目录归档返回公网 URL；
     * 上传失败时由 Spring Retry {@link Retryable} 自动指数退避重试（最多执行 4 次：初次 + 3 次重试，300ms 起 ×2）。
     */
    @Retryable(maxAttempts = 4, backoff = @Backoff(delay = 300, multiplier = 2.0))
    public UploadImageResponse uploadMedia(MultipartFile file) {
        String contentType = file.getContentType().toLowerCase();
        String ext = CONTENT_TYPE_EXTENSIONS.getOrDefault(
                contentType,
                StringUtils.getFilenameExtension(file.getOriginalFilename())
        );

        String folder = contentType.startsWith("video/") ? "video" : "image";
        String objectKey = folder + "/" + LocalDate.now().format(DATE_PATH_FMT) + "/" + IdGenerateUtils.generateId() + "." + ext;

        try {
            byte[] bytes = file.getBytes();
            PutObjectRequest request = PutObjectRequest.newBuilder()
                    .bucket(props.getBucket())
                    .key(objectKey)
                    .contentType(contentType)
                    .contentLength(bytes.length)
                    .body(BinaryData.fromBytes(bytes))
                    .build();
            ossClient.putObject(request);
        } catch (IOException ex) {
            throw new RuntimeException("Failed to read uploaded media bytes", ex);
        }

        return new UploadImageResponse(buildPublicUrl(objectKey), objectKey);
    }

    private String buildPublicUrl(String objectKey) {
        if (StringUtils.hasText(props.getCdnDomain())) {
            String domain = props.getCdnDomain().replaceAll("/+$", "");
            return domain + "/" + objectKey;
        }
        String endpointHost = StringUtils.hasText(props.getEndpoint())
                ? props.getEndpoint().replaceFirst("^https?://", "").replaceAll("/+$", "")
                : "oss-" + props.getRegion() + ".aliyuncs.com";
        return "https://" + props.getBucket() + "." + endpointHost + "/" + objectKey;
    }
}
