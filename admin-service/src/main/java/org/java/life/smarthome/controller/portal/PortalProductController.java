package org.java.life.smarthome.controller.portal;

import org.java.life.smarthome.domain.response.ProductResponse;
import org.java.life.smarthome.service.ProductCatalogService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 前台公开 — 商品列表筛选与详情展示接口（无需登录）。
 */
@RestController
@RequestMapping("/api/portal/products")
public class PortalProductController {

    private final ProductCatalogService productCatalogService;

    public PortalProductController(ProductCatalogService productCatalogService) {
        this.productCatalogService = productCatalogService;
    }

    /**
     * 按分类 ID、协议编码与关键字筛选已上架商品列表。
     */
    @GetMapping
    public ResponseEntity<List<ProductResponse>> list(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String protocol,
            @RequestParam(required = false) String q
    ) {
        return ResponseEntity.ok(productCatalogService.listProducts(categoryId, protocol, q, null, false));
    }

    /**
     * 按主键 ID 获取单个商品完整详情（含最多 9 张图 + 1 个视频及各自 altSource、协议、证书、多规格与批次采购价）。
     */
    @GetMapping("/{id}")
    public ResponseEntity<ProductResponse> detail(@PathVariable Long id) {
        ProductResponse result = productCatalogService.getProductById(id);
        return result != null ? ResponseEntity.ok(result) : ResponseEntity.notFound().build();
    }
}
