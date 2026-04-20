package com.macho.mini_shop.user;

import com.macho.mini_shop.expection.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserService implements IUserService{

    private final UserRepository userRepository;

    @Override
    public User getAuthenticatedUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        // This 'String' or 'User' depends on what you put in your UsernamePasswordAuthenticationToken
        // during the login process. Usually, it's the email/username or a UserDetails object.
        String email = authentication.getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    @Override
    public User getUserById(Long userId) {
        return null;
    }

    @Override
    public void deleteUserById(Long userId) {

    }
}
