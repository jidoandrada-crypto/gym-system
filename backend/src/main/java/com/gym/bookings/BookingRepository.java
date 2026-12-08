package com.gym.bookings;

import java.util.List;
import java.util.Optional;

// Booking services use this contract instead of depending on a storage choice.
public interface BookingRepository {
    List<WorkoutSession> findAll();

    Optional<WorkoutSession> findById(String id);

    WorkoutSession save(WorkoutSession session);
}