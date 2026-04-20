package com.macho.mini_shop.service.product;

import com.macho.mini_shop.dto.ProductDto;
import com.macho.mini_shop.model.Product;
import com.macho.mini_shop.request.AddProductRequest;
import com.macho.mini_shop.request.ProductUpdateRequest;
import org.springframework.data.domain.Page;

import java.util.List;

public interface IProductService {
    Product addProduct(AddProductRequest product);
    Product getProductById(Long id);
    void deleteProductId(Long id);
    Product updateProduct(ProductUpdateRequest product, Long productId);



    Page<Product> getAllProducts(int page, int size);
    Page<Product> getProductByCategory(String category,int page, int size);
    Page<Product> getProductByBrand(String brand,int page, int size);
    Page<Product> getProductByCategoryAndBrand(String category, String brand,int page, int size);
    Page<Product>getProductByName(String name,int page, int size);
    Page<Product>getProductByBrandAndName(String brand, String name,int page, int size);
    Long countProductsByBrandAndName(String brand, String name);

    Page<ProductDto> getConvertedProducts(Page<Product> products);

   // Page<ProductDto> getConvertedProducts(List<Product> products);

    ProductDto convertToDto(Product product);
    Product getProductByBarcode(String barcode);
}
