package org.java.life.smarthome.config;

import org.java.life.smarthome.domain.response.*;
import org.java.life.smarthome.entity.MailRecord;
import org.java.life.smarthome.service.EmailDispatchService;
import org.java.life.smarthome.utils.JsonUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.ott.OneTimeTokenGenerationSuccessHandler;
import org.springframework.util.StringUtils;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.util.UriComponentsBuilder;

import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;

/**
 * Spring Security 声明式安全配置：仅使用原生 oneTimeTokenLogin() 邮箱一次性链接登录 + Spring Session Data Redis 保持会话。
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private static final Logger log = LoggerFactory.getLogger(SecurityConfig.class);
    private static final DateTimeFormatter DATE_TIME_FMT =
        DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss").withZone(ZoneId.systemDefault());

    private static final List<String> ALLOWED_ORIGINS = List.of(
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    );

    private final EmailDispatchService emailDispatchService;

    public SecurityConfig(
        EmailDispatchService emailDispatchService
    ) {
        this.emailDispatchService = emailDispatchService;
    }

    /**
     * 邮箱 OTT 生成成功处理器：控制台打印可直接点击的 Magic Link 并通过发件箱发送。
     */
    @Bean
    public OneTimeTokenGenerationSuccessHandler ottGenerationSuccessHandler() {
        return (request, response, token) -> {
            String origin = request.getHeader(HttpHeaders.ORIGIN);
            String baseUrl = (StringUtils.hasText(origin) && ALLOWED_ORIGINS.contains(origin))
                ? origin
                : ALLOWED_ORIGINS.getFirst();
            String magicLink = UriComponentsBuilder.fromUriString(baseUrl)
                .path("/admin")
                .queryParam("ott", token.getTokenValue())
                .toUriString();
            log.info("\n============================================================\n"
                + "[OTT Magic Link] User : {}\n"
                + "[OTT Magic Link] Token: {}\n"
                + "[OTT Magic Link] Click: {}\n"
                + "============================================================",
                token.getUsername(), token.getTokenValue(), magicLink);

            MailRecord mailRecord = emailDispatchService.sendOttEmail(token.getUsername(), magicLink);
            response.setStatus(HttpStatus.OK.value());
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            response.getWriter().write(JsonUtils.writeValueAsString(new OttGenerateResponse(
                true,
                token.getUsername(),
                DATE_TIME_FMT.format(token.getExpiresAt()),
                mailRecord.getStatus()
            )));
        };
    }

    /**
     * 核心安全过滤链：公开前台路由、后台管理接口鉴权、原生 oneTimeTokenLogin 与退出登录（会话由 Spring Session Redis 托管）。
     */
    @Bean
    public SecurityFilterChain securityFilterChain(
        HttpSecurity http,
        OneTimeTokenGenerationSuccessHandler ottGenerationSuccessHandler
    ) throws Exception {
        http
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .csrf(AbstractHttpConfigurer::disable)
            .headers(headers -> headers.frameOptions(frame -> frame.sameOrigin()))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(
                    "/api/portal/**",
                    "/api/auth/ott/**",
                    "/api/auth/logout",
                    "/h2-console/**"
                ).permitAll()
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                .anyRequest().authenticated()
            )
            .oneTimeTokenLogin(ott -> ott
                .tokenGeneratingUrl("/api/auth/ott/generate")
                .loginProcessingUrl("/api/auth/ott/login")
                .showDefaultSubmitPage(false)
                .tokenGenerationSuccessHandler(ottGenerationSuccessHandler)
                .successHandler((req, res, authentication) -> {
                    res.setStatus(HttpStatus.OK.value());
                    res.setContentType(MediaType.APPLICATION_JSON_VALUE);
                    AdminUserResponse user = new AdminUserResponse(
                        authentication.getName(),
                        authentication.getAuthorities().stream().map(Object::toString).toList()
                    );
                    res.getWriter().write(JsonUtils.writeValueAsString(new AuthStatusResponse(true, user)));
                })
                .failureHandler((req, res, ex) -> {
                    res.setStatus(HttpStatus.UNAUTHORIZED.value());
                    res.setContentType(MediaType.APPLICATION_JSON_VALUE);
                    String msg = ex.getMessage() != null ? ex.getMessage() : "Invalid or expired One-Time Token.";
                    res.getWriter().write(JsonUtils.writeValueAsString(new ErrorResponse(msg)));
                })
            )
            .logout(logout -> logout
                .logoutUrl("/api/auth/logout")
                .logoutSuccessHandler((req, res, auth) -> {
                    res.setStatus(HttpStatus.OK.value());
                    res.setContentType(MediaType.APPLICATION_JSON_VALUE);
                    res.getWriter().write(JsonUtils.writeValueAsString(new LogoutResponse(true)));
                })
            )
            .exceptionHandling(ex -> ex.authenticationEntryPoint((req, res, authEx) -> {
                res.setStatus(HttpStatus.UNAUTHORIZED.value());
                res.setContentType(MediaType.APPLICATION_JSON_VALUE);
                res.getWriter().write(JsonUtils.writeValueAsString(
                    new ErrorResponse("Authentication required. Sign in via Email OTT.")
                ));
            }));

        return http.build();
    }

    /**
     * CORS 跨域配置，允许前端携带 Redis Session Cookie（credentials: include）访问。
     */
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration cfg = new CorsConfiguration();
        cfg.setAllowedOrigins(ALLOWED_ORIGINS);
        cfg.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        cfg.setAllowedHeaders(List.of("*"));
        cfg.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", cfg);
        return source;
    }
}
