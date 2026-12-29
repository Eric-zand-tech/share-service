package org.java.life.smarthome.controller.portal;

import org.java.life.smarthome.entity.Category;
import org.java.life.smarthome.entity.Certification;
import org.java.life.smarthome.entity.Protocol;
import org.java.life.smarthome.service.ProductCatalogService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * 前台公开 — 商品分类、通信协议类型与合规认证证书字典查询接口（无需登录）。
 */
@RestController
@RequestMapping("/api/portal")
public class PortalCatalogMetaController {

    private final ProductCatalogService productCatalogService;

    public PortalCatalogMetaController(ProductCatalogService productCatalogService) {
        this.productCatalogService = productCatalogService;
    }

    /**
     * 查询前台已启用的商品分类列表。
     */
    @GetMapping("/categories")
    public ResponseEntity<List<Category>> categories() {
        return ResponseEntity.ok(productCatalogService.listCategories(true));
    }

    /**
     * 查询全部通信协议类型列表。
     */
    @GetMapping("/protocols")
    public ResponseEntity<List<Protocol>> protocols() {
        return ResponseEntity.ok(productCatalogService.listProtocols());
    }

    /**
     * 查询全部合规认证证书列表。
     */
    @GetMapping("/certifications")
    public ResponseEntity<List<Certification>> certifications() {
        return ResponseEntity.ok(productCatalogService.listCertifications());
    }
}
