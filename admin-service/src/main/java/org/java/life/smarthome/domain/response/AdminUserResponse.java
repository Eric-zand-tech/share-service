package org.java.life.smarthome.domain.response;

import java.util.List;

public record AdminUserResponse(String email, List<String> roles) {}
