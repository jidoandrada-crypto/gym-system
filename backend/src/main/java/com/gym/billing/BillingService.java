package com.gym.billing;

import com.gym.plans.MembershipPlan;
import com.gym.plans.PlanService;
import com.gym.users.Member;
import com.gym.users.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
public class BillingService {
    private final UserRepository userRepository;
    private final PlanService planService;
    private final PaymentProcessor paymentProcessor;
    private final List<BillingDto> payments = new CopyOnWriteArrayList<>();

    public BillingService(UserRepository userRepository, PlanService planService, PaymentProcessor paymentProcessor) {
        this.userRepository = userRepository;
        this.planService = planService;
        this.paymentProcessor = paymentProcessor;
        seedDemoPayments();
    }

    public List<BillingDto> getPayments() {
        return List.copyOf(payments);
    }

    public BillingDto recordPayment(BillingDto.PaymentRequest request) {
        if (request == null || request.memberId() == null || request.memberId().isBlank()) {
            throw new IllegalArgumentException("Member ID is required");
        }
        if (request.paymentMethod() == null || request.paymentMethod().isBlank()) {
            throw new IllegalArgumentException("Payment method is required");
        }

        Member member = userRepository.findMember(request.memberId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Member not found"));
        MembershipPlan plan = planService.getPlan(member.getMembershipPlanId());
        String reference = UUID.randomUUID().toString();
        BillingDto.PaymentResult result = paymentProcessor.process(
                request.paymentMethod(), reference, plan.getPrice());

        BillingDto payment = new BillingDto(
                result.reference(),
                member.getId(),
                member.getFullName(),
                plan.getName(),
                request.paymentMethod().trim().toUpperCase(Locale.ROOT),
                plan.getPrice(),
                result.status(),
                Instant.now());
        payments.add(0, payment);
        return payment;
    }

    private void seedDemoPayments() {
        // Retain the sample rows shown by the original records screen.
        addDemoPayment("M1001", "CASH", "PAID");
        addDemoPayment("M1002", "GCASH", "PAID");
        addDemoPayment("M1003", "GCASH", "PAID");
        addDemoPayment("M1004", "CARD", "PENDING");
        addDemoPayment("M1005", "CASH", "PAID");
        addDemoPayment("M1006", "CASH", "PAID");
    }

    private void addDemoPayment(String memberId, String method, String status) {
        Member member = userRepository.findMember(memberId).orElseThrow();
        MembershipPlan plan = planService.getPlan(member.getMembershipPlanId());
        payments.add(new BillingDto(
                "DEMO-" + memberId,
                member.getId(),
                member.getFullName(),
                plan.getName(),
                method,
                plan.getPrice(),
                status,
                Instant.now()));
    }
}