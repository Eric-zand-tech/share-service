package org.java.life.smarthome.domain.response;

/**
 * 管理员登录态响应模型。
 */
public record AuthStatusResponse(
    boolean authenticated,
    AdminUserResponse user
) {}
