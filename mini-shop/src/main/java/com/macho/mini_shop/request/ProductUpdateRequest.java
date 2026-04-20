package com.macho.mini_shop.request;

import com.macho.mini_shop.model.Category;
import lombok.Data;

import java.math.BigDecimal;
@Data
public class ProductUpdateRequest {
    private Long id;
    private String name;
    private String brand;
    private BigDecimal price;
    private int inventory;
    private String description;
    private String barcode;
    private Category category;

}
