package com.gym.users;

// Trainers reuse the common user identity and add their own specialization.
public final class Trainer extends User {
    private final String specialization;

    public Trainer(String id, String fullName, String specialization) {
        super(id, fullName);
        if (specialization == null || specialization.isBlank()) {
            throw new IllegalArgumentException("Trainer specialization is required");
        }
        this.specialization = specialization;
    }

    public String getSpecialization() {
        return specialization;
    }

    @Override
    public String getRole() {
        return "TRAINER";
    }
}