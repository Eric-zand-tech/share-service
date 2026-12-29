package org.java.life.smarthome.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

/**
 * 通信协议字典表（protocol）：管理智能家居硬件支持的无线/有线通信协议。
 */
@TableName("protocol")
public class Protocol {
    /**
     * 协议主键 ID
     */
    @TableId(type = IdType.AUTO)
    private Long id;
    /**
     * 协议唯一编码（如 matter、wifi、zigbee、mqtt）
     */
    private String code;
    /**
     * 协议展示名称
     */
    private String name;
    /**
     * 协议技术说明
     */
    private String description;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }
}
