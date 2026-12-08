package com.gym.billing;

import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class CardPayment implements PaymentMethod {
    @Override
    public String getCode() {
        return "CARD";
    }

    @Override
    public BillingDto.PaymentResult process(String reference, BigDecimal amount) {
        // This demo records the request; it does not charge a real card.
        return new BillingDto.PaymentResult(reference, "RECORDED");
    }
}