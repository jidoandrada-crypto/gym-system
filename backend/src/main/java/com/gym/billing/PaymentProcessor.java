package com.gym.billing;

import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class PaymentProcessor {
    private final Map<String, PaymentMethod> paymentMethods;

    public PaymentProcessor(List<PaymentMethod> methods) {
        // Spring supplies every implementation; lookups then stay independent of concrete classes.
        this.paymentMethods = methods.stream().collect(Collectors.toUnmodifiableMap(
                method -> method.getCode().toUpperCase(Locale.ROOT),
                Function.identity()));
    }

    public BillingDto.PaymentResult process(String methodCode, String reference, BigDecimal amount) {
        if (methodCode == null || methodCode.isBlank()) {
            throw new IllegalArgumentException("Payment method is required");
        }
        if (amount == null || amount.signum() <= 0) {
            throw new IllegalArgumentException("Payment amount must be greater than zero");
        }

        PaymentMethod method = paymentMethods.get(methodCode.trim().toUpperCase(Locale.ROOT));
        if (method == null) {
            throw new IllegalArgumentException("Unsupported payment method: " + methodCode);
        }
        return method.process(reference, amount);
    }
}