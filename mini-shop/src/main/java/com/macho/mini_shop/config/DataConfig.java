package com.macho.mini_shop.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.data.web.config.EnableSpringDataWebSupport;

import static org.springframework.data.web.config.EnableSpringDataWebSupport.PageSerializationMode.VIA_DTO;

@Configuration
// This tells Spring to use the new, stable PagedModel format
@EnableSpringDataWebSupport(pageSerializationMode = VIA_DTO)
public class DataConfig {
}