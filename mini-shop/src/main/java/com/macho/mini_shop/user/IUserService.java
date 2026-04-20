package com.macho.mini_shop.user;

public interface IUserService {

    User getAuthenticatedUser();

    User getUserById(Long userId);
    void deleteUserById(Long userId);


}
