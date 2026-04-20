package com.macho.mini_shop.mapper;

import com.macho.mini_shop.dto.ImageDto;
import com.macho.mini_shop.dto.ProductDto;
import com.macho.mini_shop.model.Image;
import com.macho.mini_shop.model.Product;
import org.mapstruct.Mapper;
import org.springframework.data.domain.Page;

import java.util.List;

@Mapper(componentModel = "spring")
public interface ProductMapper {

    ProductDto toProductDto(Product product);
    Product toProductEntity(ProductDto productDto);
    List<ProductDto> toProductDtoList(List<Product> products);
    List<Product> toProductEntityList(List<ProductDto> productDto);

    ImageDto toImageDto(Image image);
    Image toImageEntity(ImageDto imageDto);
    List<ImageDto> toImageDtoList(List<Image> images);
    List<Image> toImageEntityList(List<ImageDto> imagesDto);
}
