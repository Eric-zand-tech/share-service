package org.java.life.smarthome.controller.admin;

import jakarta.validation.Valid;
import org.java.life.smarthome.domain.dto.ProtocolUpsertRequest;
import org.java.life.smarthome.entity.Protocol;
import org.java.life.smarthome.service.ProductCatalogService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 管理后台 — 通信协议类型管理接口（需管理员登录鉴权）。
 */
@RestController
@RequestMapping("/api/admin/protocols")
public class AdminProtocolController {

    private final ProductCatalogService productCatalogService;

    public AdminProtocolController(ProductCatalogService productCatalogService) {
        this.productCatalogService = productCatalogService;
    }

    /**
     * 查询全部通信协议类型列表。
     */
    @GetMapping
    public ResponseEntity<List<Protocol>> list() {
        return ResponseEntity.ok(productCatalogService.listProtocols());
    }

    /**
     * 新增通信协议类型。
     */
    @PostMapping
    public ResponseEntity<Protocol> create(@Valid @RequestBody ProtocolUpsertRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(productCatalogService.upsertProtocol(req));
    }

    /**
     * 删除指定通信协议类型。
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return productCatalogService.deleteProtocol(id)
            ? ResponseEntity.noContent().build()
            : ResponseEntity.notFound().build();
    }
}
