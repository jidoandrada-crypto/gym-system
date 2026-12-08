package com.gym.billing;

import java.math.BigDecimal;

// Each payment option follows this contract so the processor can dispatch by type.
public interface PaymentMethod {
    String getCode();

    BillingDto.PaymentResult process(String reference, BigDecimal amount);
}