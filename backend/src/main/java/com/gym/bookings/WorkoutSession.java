package com.gym.bookings;

import java.time.Instant;

// Session state stays private, and each setter guards the value before it is stored.
public class WorkoutSession {
    private String id;
    private String memberId;
    private String trainerId;
    private Instant startsAt;
    private int durationMinutes;
    private String status;

    public WorkoutSession(
            String id,
            String memberId,
            String trainerId,
            Instant startsAt,
            int durationMinutes,
            String status
    ) {
        setId(id);
        setMemberId(memberId);
        setTrainerId(trainerId);
        setStartsAt(startsAt);
        setDurationMinutes(durationMinutes);
        setStatus(status);
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = requireText(id, "Session ID is required");
    }

    public String getMemberId() {
        return memberId;
    }

    public void setMemberId(String memberId) {
        this.memberId = requireText(memberId, "Member ID is required");
    }

    public String getTrainerId() {
        return trainerId;
    }

    public void setTrainerId(String trainerId) {
        this.trainerId = requireText(trainerId, "Trainer ID is required");
    }

    public Instant getStartsAt() {
        return startsAt;
    }

    public void setStartsAt(Instant startsAt) {
        if (startsAt == null) {
            throw new IllegalArgumentException("Session start time is required");
        }
        this.startsAt = startsAt;
    }

    public int getDurationMinutes() {
        return durationMinutes;
    }

    public void setDurationMinutes(int durationMinutes) {
        if (durationMinutes <= 0) {
            throw new IllegalArgumentException("Session duration must be greater than zero");
        }
        this.durationMinutes = durationMinutes;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = requireText(status, "Session status is required");
    }

    private String requireText(String value, String message) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException(message);
        }
        return value;
    }
}