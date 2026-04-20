package com.macho.mini_shop.config;

import com.macho.mini_shop.role.Role;
import com.macho.mini_shop.role.RoleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
public class RoleDataLoader implements CommandLineRunner {

    private final RoleRepository roleRepository;

    @Override
    public void run(String... args) throws Exception {
        // 1. Create USER role if not exists
        if (roleRepository.findByName("USER").isEmpty()) {
            roleRepository.save(Role.builder()
                    .name("USER")
                    .createdDate(LocalDateTime.now())
                    .build());
            System.out.println("Default ROLE_USER created.");
        }

        // 2. Create ADMIN role if not exists
        if (roleRepository.findByName("ADMIN").isEmpty()) {
            roleRepository.save(Role.builder()
                    .name("ADMIN")
                    .createdDate(LocalDateTime.now())
                    .build());
            System.out.println("Default ROLE_ADMIN created.");
        }
    }
}
