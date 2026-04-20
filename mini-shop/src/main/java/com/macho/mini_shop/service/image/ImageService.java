package com.macho.mini_shop.service.image;


import com.macho.mini_shop.dto.ImageDto;
import com.macho.mini_shop.expection.ResourceNotFoundException;
import com.macho.mini_shop.model.Image;
import com.macho.mini_shop.model.Product;
import com.macho.mini_shop.repository.ImageRepository;
import com.macho.mini_shop.service.product.IProductService;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import javax.sql.rowset.serial.SerialBlob;
import java.io.IOException;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ImageService implements IImageService {
    private final ImageRepository imageRepository;
    private final IProductService productService;


    @Override
    public Image getImageById(Long id) {
        return imageRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Image not found" + id));
    }
    @Transactional
    @Override
    public void deleteImageById(Long id) {
        imageRepository.findById(id).ifPresentOrElse(imageRepository::delete, () -> {
            throw new ResourceNotFoundException("Image not found" + id);
        });
    }
    @Transactional
    @Override
    public List<ImageDto> saveImages(List<MultipartFile> files, Long productId) {
        Product product = productService.getProductById(productId);
        List<ImageDto> savedImageDto = new ArrayList<>();

        for (MultipartFile file : files) {
            try {
                Image image = new Image();
                image.setFilename(file.getOriginalFilename());
                image.setFiletype(file.getContentType());
                image.setImage(new SerialBlob(file.getBytes()));
                image.setProduct(product);

                // 1. Save the image first to generate the ID in MySQL
                Image savedImage = imageRepository.save(image);

                // 2. Now that savedImage.getId() is NOT null, create the URL
                String downloadUrl = "/api/v1/images/image/download/" + savedImage.getId();

                // 3. SET the URL back into the entity and SAVE AGAIN
                savedImage.setDownloadUrl(downloadUrl);
                imageRepository.save(savedImage); // This update fills the NULL column!

                // 4. Return the DTO
                ImageDto imageDto = new ImageDto();
                imageDto.setId(savedImage.getId());
                imageDto.setFileName(savedImage.getFilename());
                imageDto.setDownloadUrl(downloadUrl);
                savedImageDto.add(imageDto);

            } catch (IOException | SQLException e) {
                throw new RuntimeException("Failed to store image: " + e.getMessage());
            }
        }
        return savedImageDto;
    }
    @Transactional
    @Override
    public void updateImage(MultipartFile file, Long imageId) {
        Image image = getImageById(imageId);
        try {
            image.setFilename(file.getOriginalFilename());
            image.setFilename(file.getOriginalFilename());
            image.setImage(new SerialBlob(file.getBytes()));
            imageRepository.save(image);
        }catch (IOException | SQLException e){
           throw new RuntimeException(e.getMessage());
        }
    }
}
