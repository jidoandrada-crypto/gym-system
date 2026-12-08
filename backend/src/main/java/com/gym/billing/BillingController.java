package com.gym.billing;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
public class BillingController {
    private final BillingService billingService;

    public BillingController(BillingService billingService) {
        this.billingService = billingService;
    }

    @GetMapping
    public List<BillingDto> getPayments() {
        return billingService.getPayments();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BillingDto recordPayment(@RequestBody BillingDto.PaymentRequest request) {
        return billingService.recordPayment(request);
    }
}