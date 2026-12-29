package org.java.life.smarthome.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;

/**
 * 合规认证证书表（certification）：向客户展示产品所通过的安规/无线/环保认证。
 */
@TableName("certification")
public class Certification {
    /**
     * 证书主键 ID
     */
    @TableId(type = IdType.AUTO)
    private Long id;
    /**
     * 证书简称（唯一，如 UKCA、CE）
     */
    private String name;
    /**
     * 证书全称与标准含义说明
     */
    private String fullName;
    /**
     * 证书编号（选填，可空）
     */
    private String certificateNo;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getCertificateNo() {
        return certificateNo;
    }

    public void setCertificateNo(String certificateNo) {
        this.certificateNo = certificateNo;
    }
}
