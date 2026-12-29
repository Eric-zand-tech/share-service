package org.java.life.smarthome.service.impl;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.Arrays;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * 后台管理员认证加载服务：管理员允许登录的邮箱直接在 application.yml 中配置，无需建表。
 */
@Service
public class AdminUserDetailsService implements UserDetailsService {

    private final Set<String> allowedAdminEmails;

    public AdminUserDetailsService(
        @Value("${auraon.admin.emails:admin@auraon.io}") String adminEmails
    ) {
        this.allowedAdminEmails = Arrays.stream(adminEmails.split(","))
            .map(String::trim)
            .map(String::toLowerCase)
            .filter(StringUtils::hasText)
            .collect(Collectors.toSet());
    }

    /**
     * 校验邮箱是否在 application.yml 允许的管理员白名单中（仅支持 OTT 无密码登录）。
     */
    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        String normalized = StringUtils.hasText(username) ? username.trim().toLowerCase() : "";
        if (!allowedAdminEmails.contains(normalized)) {
            throw new UsernameNotFoundException("Admin email is not authorized in application.yml: " + username);
        }
        return User.builder()
            .username(normalized)
            .password("{noop}OTT_ONLY_NO_PASSWORD")
            .authorities(new SimpleGrantedAuthority("ROLE_ADMIN"))
            .build();
    }
}
