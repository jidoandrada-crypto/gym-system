package com.gym.bookings;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {
    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @GetMapping
    public List<WorkoutSession> getBookings() {
        return bookingService.getBookings();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public WorkoutSession createBooking(@RequestBody BookingService.BookingRequest request) {
        return bookingService.createBooking(request);
    }
}
