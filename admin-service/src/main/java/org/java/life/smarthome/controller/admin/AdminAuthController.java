package org.java.life.smarthome.controller.admin;

import org.java.life.smarthome.domain.response.AdminUserResponse;
import org.java.life.smarthome.domain.response.AuthStatusResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 管理后台 — 当前登录管理员信息查询接口。
 */
@RestController
@RequestMapping("/api/admin")
public class AdminAuthController {

    /**
     * 返回当前已通过邮箱 OTT 登录的管理员账号与权限列表。
     */
    @GetMapping("/me")
    public ResponseEntity<AuthStatusResponse> currentAdmin(Authentication authentication) {
        AdminUserResponse user = new AdminUserResponse(
            authentication.getName(),
            authentication.getAuthorities().stream().map(Object::toString).toList()
        );
        return ResponseEntity.ok(new AuthStatusResponse(true, user));
    }
}
