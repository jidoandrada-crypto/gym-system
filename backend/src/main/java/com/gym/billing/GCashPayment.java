package com.gym.billing;

import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class GCashPayment implements PaymentMethod {
    @Override
    public String getCode() {
        return "GCASH";
    }

    @Override
    public BillingDto.PaymentResult process(String reference, BigDecimal amount) {
        // This demo records the request; it does not contact GCash.
        return new BillingDto.PaymentResult(reference, "RECORDED");
    }
}