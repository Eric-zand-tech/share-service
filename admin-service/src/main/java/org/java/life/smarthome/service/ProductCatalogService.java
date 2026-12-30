package org.java.life.smarthome.service;

import org.java.life.smarthome.domain.dto.CategoryUpsertRequest;
import org.java.life.smarthome.domain.dto.CertificationUpsertRequest;
import org.java.life.smarthome.domain.dto.ProductUpsertRequest;
import org.java.life.smarthome.domain.dto.ProtocolUpsertRequest;
import org.java.life.smarthome.domain.response.ProductResponse;
import org.java.life.smarthome.entity.Category;
import org.java.life.smarthome.entity.Certification;
import org.java.life.smarthome.entity.Product;
import org.java.life.smarthome.entity.Protocol;
import org.java.life.smarthome.enums.ProductStatus;

import java.util.List;

/**
 * 商品目录与多规格批次价管理服务接口（涵盖商品 SPU、媒体资源、SKU 编码、阶梯采购价、分类、协议与证书）。
 */
public interface ProductCatalogService {

    /**
     * 按分类 ID、协议编码、标题关键字与状态筛选商品列表。
     */
    List<ProductResponse> listProducts(
        Long categoryId,
        String protocolCode,
        String q,
        ProductStatus status,
        boolean includeAllStatuses
    );

    /**
     * 按商品主键 ID 查询单个商品完整展示详情。
     */
    ProductResponse getProductById(Long id);

    /**
     * 新增或更新商品，在事务内同步维护媒体资源、协议、证书、SKU 及批次阶梯采购价。
     */
    ProductResponse upsertProduct(Long existingId, ProductUpsertRequest req);

    /**
     * 快速变更商品上架/下架/草稿状态。
     */
    ProductResponse updateProductStatus(Long id, ProductStatus status);

    /**
     * 级联删除商品及其关联的媒体资源、协议、证书、SKU 与批次阶梯采购价。
     */
    boolean deleteProduct(Long id);

    /**
     * 统计全站商品总数。
     */
    int countAllProducts();

    /**
     * 统计全站已配置的商品 SKU 总数。
     */
    int countAllSkus();

    /**
     * 查询商品分类列表。
     */
    List<Category> listCategories(boolean activeOnly);

    /**
     * 新增或更新商品分类。
     */
    Category upsertCategory(Long id, CategoryUpsertRequest req);

    /**
     * 删除指定商品分类。
     */
    boolean deleteCategory(Long id);

    /**
     * 查询全部通信协议类型列表。
     */
    List<Protocol> listProtocols();

    /**
     * 新增通信协议类型。
     */
    Protocol upsertProtocol(ProtocolUpsertRequest req);

    /**
     * 删除指定通信协议类型。
     */
    boolean deleteProtocol(Long id);

    /**
     * 查询全部合规认证证书列表。
     */
    List<Certification> listCertifications();

    /**
     * 新增合规认证证书。
     */
    Certification upsertCertification(CertificationUpsertRequest req);

    /**
     * 删除指定合规认证证书。
     */
    boolean deleteCertification(Long id);

    /**
     * 将 Product 实体及其关联数据组装为前端响应模型。
     */
    ProductResponse toProductView(Product p);
}
