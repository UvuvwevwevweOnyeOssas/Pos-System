package com.macho.mini_shop.service.product;

import com.macho.mini_shop.dto.ImageDto;
import com.macho.mini_shop.dto.ProductDto;
import com.macho.mini_shop.expection.ProductNotFoundException;
import com.macho.mini_shop.expection.ResourceNotFoundException;
import com.macho.mini_shop.mapper.ProductMapper;
import com.macho.mini_shop.model.Category;
import com.macho.mini_shop.model.Image;
import com.macho.mini_shop.model.Product;
import com.macho.mini_shop.repository.CategoryRepository;
import com.macho.mini_shop.repository.ImageRepository;
import com.macho.mini_shop.repository.ProductRepository;
import com.macho.mini_shop.request.AddProductRequest;
import com.macho.mini_shop.request.ProductUpdateRequest;

import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ProductService implements IProductService {
    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ImageRepository imageRepository;
    private final ProductMapper productMapper;

    @Transactional
    @Override
    public Product addProduct(AddProductRequest request) {
        // check if the category is found in the DB
        //if yes, set it as the new product category
        // if not , the save it as a new category
        //then set as the new product category.

        Category category = Optional.ofNullable(categoryRepository.findByName(request.getCategory().getName()))
                .orElseGet(()-> {
                   Category newCategory = new Category(request.getCategory().getName());
                    return categoryRepository.save(newCategory);
                });
        request.setCategory(category);
        return productRepository.save(createProduct(request,category));
    }

    private Product createProduct(AddProductRequest request, Category category) {
      Product product = new Product(
               request.getName(),
               request.getBrand(),
               request.getPrice(),
               request.getInventory(),
               request.getDescription(),
               category
       );
        product.setBarcode(request.getBarcode());
        return product;
    }

    @Transactional(readOnly = true)
    @Override
    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(()->new ProductNotFoundException("Product not found!"));
    }
    @Transactional
    @Override
    public void deleteProductId(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        // Instead of repository.delete(product), we just disable it
        product.setActive(false);
        productRepository.save(product);
    }
    @Transactional
    @Override
    public Product updateProduct(ProductUpdateRequest request, Long productId) {
        return productRepository.findById(productId)
                .map(exitstingProduct ->updateExistingProduct(exitstingProduct,request))
                .map(productRepository :: save)
                .orElseThrow(()->new ProductNotFoundException("Product not found!"));

    }

    private Product updateExistingProduct(Product existingProduct, ProductUpdateRequest request) {
        existingProduct.setName(request.getName());
        existingProduct.setBrand(request.getBrand());
        existingProduct.setPrice(request.getPrice());
        existingProduct.setInventory(request.getInventory());
        existingProduct.setDescription(request.getDescription());
        existingProduct.setBarcode(request.getBarcode());


        Category category = categoryRepository.findByName(request.getCategory().getName());
        existingProduct.setCategory(category);
        return existingProduct;
    }
    @Transactional(readOnly = true)
    @Override
    public Page<Product> getAllProducts(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "id"));
        return productRepository.findAllByActiveTrue(pageable);
    }
    @Override
    public Page<Product> getProductByCategory(String category, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return productRepository.findByCategoryName(category, pageable);
    }

    @Override
    public Page<Product> getProductByBrand(String brand, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return productRepository.findByBrand(brand, pageable);
    }

    @Override
    public Page<Product> getProductByCategoryAndBrand(String category, String brand, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return productRepository.findByCategoryNameAndBrand(category, brand, pageable);
    }

    @Override
    public Page<Product> getProductByName(String name, int page, int size) {
        Pageable pageable = PageRequest.of(page, size,Sort.by(Sort.Direction.DESC, "id"));
        return productRepository.findByNameContainingIgnoreCase(name, pageable);
    }

    @Override
    public Page<Product> getProductByBrandAndName(String brand, String name, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return productRepository.findByBrandAndName(brand, name, pageable);
    }

    @Override
    public Long countProductsByBrandAndName(String brand, String name) {
        return productRepository.countByBrandAndName(brand, name);
    }

    @Override
    public Page<ProductDto> getConvertedProducts(Page<Product> products) {
        // MapStruct can handle list conversion directly and much faster
        return products.map(this::convertToDto);
    }

    @Override
    public ProductDto convertToDto(Product product) {
        // 1. Use MapStruct to map the basic Product fields to ProductDto
        ProductDto productDto = productMapper.toProductDto(product);

        // 2. Keep your existing logic for fetching images
        List<Image> images = imageRepository.findByProductId(product.getId());

        // 3. Use MapStruct to convert the list of Images to ImageDtos
        List<ImageDto> imagesDto = productMapper.toImageDtoList(images);

        productDto.setImages(imagesDto);
        return productDto;
    }

    @Override
    public Product getProductByBarcode(String barcode) {
        return productRepository.findByBarcode(barcode)
                .filter(Product::isActive)
                .orElseThrow(() -> new ProductNotFoundException("Product with barcode " + barcode + " not found!"));
    }
}
