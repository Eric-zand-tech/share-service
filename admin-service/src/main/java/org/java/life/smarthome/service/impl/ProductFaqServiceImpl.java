package org.java.life.smarthome.service.impl;

import org.java.life.smarthome.domain.dto.ProductFaqUpsertRequest;
import org.java.life.smarthome.domain.response.ProductFaqResponse;
import org.java.life.smarthome.entity.Product;
import org.java.life.smarthome.entity.ProductFaq;
import org.java.life.smarthome.repository.ProductFaqRepository;
import org.java.life.smarthome.repository.ProductRepository;
import org.java.life.smarthome.service.ProductFaqService;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

/**
 * 商品 FAQ 管理服务实现：负责按商品维度增删改查 FAQ，并在变更时同步清理商品缓存。
 */
@Service
public class ProductFaqServiceImpl implements ProductFaqService {

    private final ProductFaqRepository productFaqRepository;
    private final ProductRepository productRepository;

    public ProductFaqServiceImpl(
        ProductFaqRepository productFaqRepository,
        ProductRepository productRepository
    ) {
        this.productFaqRepository = productFaqRepository;
        this.productRepository = productRepository;
    }

    /**
     * 按商品 ID 与关键字查询 FAQ 列表，并附带所属商品标题。
     */
    @Override
    public List<ProductFaqResponse> listFaqs(Long productId, String q) {
        List<ProductFaq> faqs = productFaqRepository.search(productId, false, q);
        Map<Long, String> titleByProductId = productRepository.list().stream()
            .collect(Collectors.toMap(Product::getId, Product::getTitle, (a, b) -> a));

        return faqs.stream()
            .map(faq -> toResponse(faq, titleByProductId.getOrDefault(faq.getProductId(), "")))
            .toList();
    }

    /**
     * 新增或更新商品 FAQ，并清理商品缓存以保证详情页与 GEO 数据实时生效。
     */
    @Override
    @Transactional
    @CacheEvict(cacheNames = {"products", "productDetail"}, allEntries = true)
    public ProductFaqResponse upsertFaq(Long id, ProductFaqUpsertRequest req) {
        Product product = productRepository.getById(req.productId());
        if (Objects.isNull(product)) {
            throw new IllegalArgumentException("Invalid productId: " + req.productId());
        }

        ProductFaq existing = Objects.nonNull(id) ? productFaqRepository.getById(id) : null;
        if (Objects.nonNull(id) && Objects.isNull(existing)) {
            throw new IllegalArgumentException("FAQ not found: " + id);
        }

        OffsetDateTime now = OffsetDateTime.now();
        ProductFaq entity = Objects.nonNull(existing) ? existing : new ProductFaq();
        entity.setProductId(req.productId());
        entity.setQuestion(req.question().trim());
        entity.setAnswer(req.answer().trim());
        entity.setSortOrder(Objects.nonNull(req.sortOrder()) ? req.sortOrder() : 0);
        entity.setVisibleToVisitor(Objects.nonNull(req.visibleToVisitor()) ? req.visibleToVisitor() : false);
        entity.setActive(Objects.nonNull(req.active()) ? req.active() : true);
        if (Objects.isNull(existing)) {
            entity.setCreatedAt(now);
        }
        entity.setUpdatedAt(now);

        productFaqRepository.saveOrUpdate(entity);
        return toResponse(entity, product.getTitle());
    }

    /**
     * 删除指定商品 FAQ，并清理商品缓存。
     */
    @Override
    @Transactional
    @CacheEvict(cacheNames = {"products", "productDetail"}, allEntries = true)
    public boolean deleteFaq(Long id) {
        return productFaqRepository.removeById(id);
    }

    private ProductFaqResponse toResponse(ProductFaq faq, String productTitle) {
        return new ProductFaqResponse(
            faq.getId(),
            faq.getProductId(),
            productTitle,
            faq.getQuestion(),
            faq.getAnswer(),
            Objects.nonNull(faq.getSortOrder()) ? faq.getSortOrder() : 0,
            Boolean.TRUE.equals(faq.getVisibleToVisitor()),
            Boolean.TRUE.equals(faq.getActive()),
            String.valueOf(faq.getCreatedAt()),
            String.valueOf(faq.getUpdatedAt())
        );
    }
}
