package com.gym.bookings;

import org.springframework.stereotype.Repository;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

@Repository
public class InMemoryBookingRepository implements BookingRepository {
    // This demo store is replaced by a database-backed implementation when needed.
    private final Map<String, WorkoutSession> sessions = new ConcurrentHashMap<>();

    @Override
    public List<WorkoutSession> findAll() {
        return sessions.values().stream()
                .sorted(Comparator.comparing(WorkoutSession::getStartsAt))
                .toList();
    }

    @Override
    public Optional<WorkoutSession> findById(String id) {
        return Optional.ofNullable(sessions.get(id));
    }

    @Override
    public WorkoutSession save(WorkoutSession session) {
        sessions.put(session.getId(), session);
        return session;
    }
}
