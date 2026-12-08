package com.gym.billing;

import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class CashPayment implements PaymentMethod {
    @Override
    public String getCode() {
        return "CASH";
    }

    @Override
    public BillingDto.PaymentResult process(String reference, BigDecimal amount) {
        // Keep the same result shape as the other demo payment methods.
        return new BillingDto.PaymentResult(reference, "RECORDED");
    }
}
