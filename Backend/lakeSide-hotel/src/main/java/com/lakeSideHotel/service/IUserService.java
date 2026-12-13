package com.lakeSideHotel.service;

import java.util.List;

import com.lakeSideHotel.model.User;
import com.lakeSideHotel.request.RegisterRequest;
import com.lakeSideHotel.response.UserResponse;

public interface IUserService {

    UserResponse registerUser(RegisterRequest request);

    List<UserResponse> getUsers();

    void deleteUser(String email);

    UserResponse getUserResponse(String email);

    User getUser(String email);

    UserResponse toUserResponse(User user);
}
