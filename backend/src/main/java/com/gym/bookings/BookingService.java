package com.gym.bookings;

import com.gym.users.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class BookingService {
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;

    public BookingService(BookingRepository bookingRepository, UserRepository userRepository) {
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
    }

    public List<WorkoutSession> getBookings() {
        return bookingRepository.findAll();
    }

    public WorkoutSession createBooking(BookingRequest request) {
        if (request == null) {
            throw new IllegalArgumentException("Booking details are required");
        }
        if (request.memberId() == null || request.memberId().isBlank()) {
            throw new IllegalArgumentException("Member ID is required");
        }
        if (request.trainerId() == null || request.trainerId().isBlank()) {
            throw new IllegalArgumentException("Trainer ID is required");
        }
        // Check both user subtypes before saving a session that refers to them.
        userRepository.findMember(request.memberId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Member not found"));
        userRepository.findTrainer(request.trainerId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Trainer not found"));

        WorkoutSession session = new WorkoutSession(
                UUID.randomUUID().toString(),
                request.memberId(),
                request.trainerId(),
                request.startsAt(),
                request.durationMinutes(),
                "SCHEDULED");
        return bookingRepository.save(session);
    }

    public record BookingRequest(String memberId, String trainerId, Instant startsAt, int durationMinutes) {
    }
}