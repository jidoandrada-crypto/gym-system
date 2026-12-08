package com.gym.billing;

import java.math.BigDecimal;
import java.time.Instant;

// A JavaBean keeps payment data easy to bind to and serialize from REST endpoints.
public class BillingDto {
    private String id;
    private String memberId;
    private String memberName;
    private String planName;
    private String paymentMethod;
    private BigDecimal amount;
    private String status;
    private Instant createdAt;

    public BillingDto() {
    }

    public BillingDto(
            String id,
            String memberId,
            String memberName,
            String planName,
            String paymentMethod,
            BigDecimal amount,
            String status,
            Instant createdAt
    ) {
        this.id = id;
        this.memberId = memberId;
        this.memberName = memberName;
        this.planName = planName;
        this.paymentMethod = paymentMethod;
        this.amount = amount;
        this.status = status;
        this.createdAt = createdAt;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getMemberId() {
        return memberId;
    }

    public void setMemberId(String memberId) {
        this.memberId = memberId;
    }

    public String getMemberName() {
        return memberName;
    }

    public void setMemberName(String memberName) {
        this.memberName = memberName;
    }

    public String getPlanName() {
        return planName;
    }

    public void setPlanName(String planName) {
        this.planName = planName;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    public record PaymentRequest(String memberId, String paymentMethod) {
    }

    public record PaymentResult(String reference, String status) {
    }
}