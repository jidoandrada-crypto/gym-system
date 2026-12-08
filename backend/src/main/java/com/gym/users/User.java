package com.gym.users;

// Shared identity lives here; each user type supplies its own role.
public abstract class User {
    private final String id;
    private final String fullName;

    protected User(String id, String fullName) {
        if (id == null || id.isBlank() || fullName == null || fullName.isBlank()) {
            throw new IllegalArgumentException("User ID and name are required");
        }
        this.id = id;
        this.fullName = fullName;
    }

    public String getId() {
        return id;
    }

    public String getFullName() {
        return fullName;
    }

    public abstract String getRole();
}