package com.macho.mini_shop.repository;

import com.macho.mini_shop.model.Image;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ImageRepository extends JpaRepository<Image,Long> {


    List<Image> findByProductId(Long id);
}
