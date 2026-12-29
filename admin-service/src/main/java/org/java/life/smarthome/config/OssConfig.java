package org.java.life.smarthome.config;

import com.aliyun.sdk.service.oss2.OSSClient;
import com.aliyun.sdk.service.oss2.OSSClientBuilder;
import com.aliyun.sdk.service.oss2.credentials.StaticCredentialsProvider;
import org.java.life.smarthome.properties.AliyunOssProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.util.StringUtils;

/**
 * 阿里云 OSS Java SDK V2 客户端 Bean 配置（由 Spring 容器统一管理单例生命周期与自动关闭）。
 */
@Configuration
public class OssConfig {

    /**
     * 注册阿里云 OSSClient 单例 Bean，容器关闭时自动调用 close()。
     */
    @Bean(destroyMethod = "close")
    public OSSClient ossClient(AliyunOssProperties props) {
        OSSClientBuilder builder = OSSClient.newBuilder()
            .credentialsProvider(new StaticCredentialsProvider(
                props.getAccessKeyId(),
                props.getAccessKeySecret()
            ))
            .region(props.getRegion());
        if (StringUtils.hasText(props.getEndpoint())) {
            builder.endpoint(props.getEndpoint());
        }
        return builder.build();
    }
}
