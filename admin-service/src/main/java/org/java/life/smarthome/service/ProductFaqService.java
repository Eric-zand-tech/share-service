package org.java.life.smarthome.service;

import org.java.life.smarthome.domain.dto.ProductFaqUpsertRequest;
import org.java.life.smarthome.domain.response.ProductFaqResponse;

import java.util.List;

/**
 * 商品 FAQ 管理服务接口（支持按商品维度维护多个问答条目）。
 */
public interface ProductFaqService {

    /**
     * 按商品 ID 与关键字查询 FAQ 列表（供管理后台筛选使用）。
     */
    List<ProductFaqResponse> listFaqs(Long productId, String q);

    /**
     * 新增或更新商品 FAQ。
     */
    ProductFaqResponse upsertFaq(Long id, ProductFaqUpsertRequest req);

    /**
     * 删除指定商品 FAQ。
     */
    boolean deleteFaq(Long id);
}
