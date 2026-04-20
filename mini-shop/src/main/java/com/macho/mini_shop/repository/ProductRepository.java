package com.macho.mini_shop.repository;

import com.macho.mini_shop.model.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;


public interface ProductRepository extends JpaRepository<Product, Long> {
    Page<Product> findByCategoryName(String category, Pageable pageable);

    Page<Product> findByBrand(String brand, Pageable pageable);

    Page<Product> findByCategoryNameAndBrand(String category, String brand, Pageable pageable);

    Page<Product> findByName(String name, Pageable pageable);

    Page<Product> findByBrandAndName(String brand,String name, Pageable pageable);

    Long countByBrandAndName(String brand, String name);

    Optional<Product> findByBarcode(String barcode);

    Page<Product> findAllByActiveTrue(Pageable pageable);
    Page<Product> findByNameContainingIgnoreCase(String name, Pageable pageable);

}
