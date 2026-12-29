package org.java.life.smarthome.domain.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * 通信协议字典创建请求参数。
 */
public record ProtocolUpsertRequest(
    @NotBlank(message = "Protocol code is required")
    @Size(max = 64)
    String code,

    @NotBlank(message = "Protocol name is required")
    @Size(max = 120)
    String name,

    @Size(max = 500)
    String description
) {}
