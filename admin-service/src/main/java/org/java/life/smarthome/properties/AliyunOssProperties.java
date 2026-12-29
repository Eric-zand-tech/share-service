package org.java.life.smarthome.properties;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * 阿里云 OSS Java SDK V2 配置属性（通过环境变量注入密钥，禁止硬编码）。
 */
@Component
@ConfigurationProperties(prefix = "aliyun.oss")
public class AliyunOssProperties {

    /**
     * OSS 地域标识（如 cn-shenzhen、cn-hangzhou，V2 签名必填）
     */
    private String region;
    /**
     * OSS 访问域名 Endpoint（可选，如 https://oss-cn-shenzhen.aliyuncs.com）
     */
    private String endpoint;
    /**
     * OSS Bucket 名称
     */
    private String bucket;
    /**
     * AccessKey ID
     */
    private String accessKeyId;
    /**
     * AccessKey Secret
     */
    private String accessKeySecret;
    /**
     * 自定义 CDN 加速域名（选填）
     */
    private String cdnDomain;
    /**
     * 对象存储路径前缀（默认 products）
     */
    private String prefix;

    public String getRegion() {
        return region;
    }

    public void setRegion(String region) {
        this.region = region;
    }

    public String getEndpoint() {
        return endpoint;
    }

    public void setEndpoint(String endpoint) {
        this.endpoint = endpoint;
    }

    public String getBucket() {
        return bucket;
    }

    public void setBucket(String bucket) {
        this.bucket = bucket;
    }

    public String getAccessKeyId() {
        return accessKeyId;
    }

    public void setAccessKeyId(String accessKeyId) {
        this.accessKeyId = accessKeyId;
    }

    public String getAccessKeySecret() {
        return accessKeySecret;
    }

    public void setAccessKeySecret(String accessKeySecret) {
        this.accessKeySecret = accessKeySecret;
    }

    public String getCdnDomain() {
        return cdnDomain;
    }

    public void setCdnDomain(String cdnDomain) {
        this.cdnDomain = cdnDomain;
    }
}
