package com.macho.mini_shop.controller;


import com.macho.mini_shop.expection.AlreadyExistsException;
import com.macho.mini_shop.expection.ResourceNotFoundException;
import com.macho.mini_shop.model.Category;
import com.macho.mini_shop.response.ApiResponse;

import com.macho.mini_shop.service.category.ICategoryService;
import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

import static org.springframework.http.HttpStatus.*;

@RequiredArgsConstructor
@RestController
@RequestMapping("categories")
public class CategoryController {

    private final ICategoryService categoryService;


    @GetMapping("/all")
    public ResponseEntity<ApiResponse> getAllCategories() {
        List<Category> categories = categoryService.getAllCategories();
        return ResponseEntity.ok(new ApiResponse("Found", categories));
    }
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/add")
    public ResponseEntity<ApiResponse> addCategory(@RequestBody Category name) {
        Category theCategory = categoryService.addCategory(name);
        return ResponseEntity.ok(new ApiResponse("Added", theCategory));
    }

   @GetMapping("/category/{id}/id")
    public ResponseEntity<ApiResponse> getCategoryById(@PathVariable Long id) {
        Category theCategory = categoryService.getCategoryById(id);
        return ResponseEntity.ok(new ApiResponse("Found", theCategory));
    }

    @GetMapping("/category/{name}/category")
    public ResponseEntity<ApiResponse> getCategoryByName(@PathVariable String name) {
        Category theCategory = categoryService.getCategoryByName(name);
        return ResponseEntity.ok(new ApiResponse("Found", theCategory));
    }
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/category/{id}/delete")
    public ResponseEntity<ApiResponse> deleteCategory(@PathVariable Long id) {
        categoryService.deleteCategoryById(id);
        return ResponseEntity.ok(new ApiResponse("Found", null));
    }
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}/category")
    public ResponseEntity<ApiResponse> updateCategory(@PathVariable Long id, @RequestBody Category category) {
        Category updateCategory = categoryService.updateCategory(category, id);
        return ResponseEntity.ok(new ApiResponse("Update success", updateCategory));
    }

}
