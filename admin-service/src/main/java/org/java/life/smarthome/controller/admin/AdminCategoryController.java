package org.java.life.smarthome.controller.admin;

import jakarta.validation.Valid;
import org.java.life.smarthome.domain.dto.CategoryUpsertRequest;
import org.java.life.smarthome.entity.Category;
import org.java.life.smarthome.service.ProductCatalogService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 管理后台 — 商品分类管理接口（需管理员登录鉴权）。
 */
@RestController
@RequestMapping("/api/admin/categories")
public class AdminCategoryController {

    private final ProductCatalogService productCatalogService;

    public AdminCategoryController(ProductCatalogService productCatalogService) {
        this.productCatalogService = productCatalogService;
    }

    /**
     * 查询全部商品分类（包含未启用分类）。
     */
    @GetMapping
    public ResponseEntity<List<Category>> list() {
        return ResponseEntity.ok(productCatalogService.listCategories(false));
    }

    /**
     * 新增商品分类。
     */
    @PostMapping
    public ResponseEntity<Category> create(@Valid @RequestBody CategoryUpsertRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(productCatalogService.upsertCategory(null, req));
    }

    /**
     * 更新指定商品分类。
     */
    @PutMapping("/{id}")
    public ResponseEntity<Category> update(@PathVariable Long id, @Valid @RequestBody CategoryUpsertRequest req) {
        return ResponseEntity.ok(productCatalogService.upsertCategory(id, req));
    }

    /**
     * 删除指定商品分类。
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return productCatalogService.deleteCategory(id)
            ? ResponseEntity.noContent().build()
            : ResponseEntity.notFound().build();
    }
}
