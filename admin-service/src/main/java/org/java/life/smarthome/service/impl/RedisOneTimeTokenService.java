package org.java.life.smarthome.service.impl;

import org.java.life.smarthome.utils.IdGenerateUtils;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.security.authentication.ott.*;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.Duration;
import java.time.Instant;

/**
 * 基于 Redis 的 Spring Security 一次性登录令牌（OTT）服务：利用 Redis TTL 自动过期 + GETDEL 原子消费。
 */
@Service
public class RedisOneTimeTokenService implements OneTimeTokenService {

    private static final String KEY_PREFIX = "auraon:ott:";

    private final StringRedisTemplate redisTemplate;
    private final long ttlMinutes;

    public RedisOneTimeTokenService(
        StringRedisTemplate redisTemplate,
        @Value("${auraon.ott.token-ttl-minutes:5}") long ttlMinutes
    ) {
        this.redisTemplate = redisTemplate;
        this.ttlMinutes = ttlMinutes;
    }

    /**
     * 生成一次性随机令牌并写入 Redis（默认 5 分钟过期）。
     */
    @Override
    public OneTimeToken generate(GenerateOneTimeTokenRequest request) {
        String tokenValue = IdGenerateUtils.generateId();
        Duration ttl = Duration.ofMinutes(ttlMinutes);
        Instant expiresAt = Instant.now().plus(ttl);
        redisTemplate.opsForValue().set(KEY_PREFIX + tokenValue, request.getUsername(), ttl);
        return new DefaultOneTimeToken(tokenValue, request.getUsername(), expiresAt);
    }

    /**
     * 原子读取并删除 Redis 中的一次性令牌，确保同一令牌只能使用一次。
     */
    @Override
    public OneTimeToken consume(OneTimeTokenAuthenticationToken authenticationToken) {
        String tokenValue = authenticationToken.getTokenValue();
        if (!StringUtils.hasText(tokenValue)) {
            return null;
        }
        String username = redisTemplate.opsForValue().getAndDelete(KEY_PREFIX + tokenValue);
        if (!StringUtils.hasText(username)) {
            return null;
        }
        return new DefaultOneTimeToken(tokenValue, username, Instant.now().plusSeconds(1));
    }
}
