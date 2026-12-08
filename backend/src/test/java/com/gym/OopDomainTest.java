package com.gym;

import com.gym.billing.BillingDto;
import com.gym.billing.BillingService;
import com.gym.billing.CardPayment;
import com.gym.billing.CashPayment;
import com.gym.billing.GCashPayment;
import com.gym.billing.PaymentProcessor;
import com.gym.bookings.BookingService;
import com.gym.bookings.InMemoryBookingRepository;
import com.gym.plans.AnnualPlan;
import com.gym.plans.InMemoryPlanRepository;
import com.gym.plans.MembershipPlan;
import com.gym.plans.MonthlyPlan;
import com.gym.plans.PlanService;
import com.gym.plans.QuarterlyPlan;
import com.gym.users.Member;
import com.gym.users.Trainer;
import com.gym.users.User;
import com.gym.users.UserRepository;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class OopDomainTest {
    @Test
    void planSubclassesProvideTheirOwnDurationAndType() {
        List<MembershipPlan> plans = List.of(new MonthlyPlan(), new QuarterlyPlan(), new AnnualPlan());

        assertEquals(List.of(1, 3, 12), plans.stream().map(MembershipPlan::getDurationMonths).toList());
        assertEquals(List.of("MONTHLY", "QUARTERLY", "ANNUAL"), plans.stream().map(MembershipPlan::getType).toList());
    }

    @Test
    void userSubclassesOverrideTheSharedRoleContract() {
        User member = new Member("M1", "A Member", "monthly");
        User trainer = new Trainer("T1", "A Trainer", "Strength");

        assertEquals("MEMBER", member.getRole());
        assertEquals("TRAINER", trainer.getRole());
    }

    @Test
    void billingDispatchesToPaymentImplementationsAndRecordsTheResult() {
        UserRepository users = new UserRepository();
        PlanService plans = new PlanService(new InMemoryPlanRepository());
        PaymentProcessor processor = new PaymentProcessor(
                List.of(new CashPayment(), new CardPayment(), new GCashPayment()));
        BillingService billing = new BillingService(users, plans, processor);

        BillingDto payment = billing.recordPayment(new BillingDto.PaymentRequest("M1001", "gcash"));

        assertEquals("RECORDED", payment.getStatus());
        assertEquals("GCASH", payment.getPaymentMethod());
        assertEquals(new BigDecimal("1500.00"), payment.getAmount());
        assertEquals(payment, billing.getPayments().get(0));
        assertThrows(IllegalArgumentException.class,
                () -> processor.process("UNKNOWN", "test-reference", BigDecimal.ONE));
    }

    @Test
    void bookingUsesRepositoryAbstractionAndEncapsulatedSessionFields() {
        UserRepository users = new UserRepository();
        InMemoryBookingRepository repository = new InMemoryBookingRepository();
        BookingService bookings = new BookingService(repository, users);

        var session = bookings.createBooking(new BookingService.BookingRequest(
                "M1001", "T2001", Instant.parse("2027-01-01T10:00:00Z"), 45));

        assertEquals("SCHEDULED", session.getStatus());
        assertEquals(session, repository.findById(session.getId()).orElseThrow());
        assertThrows(IllegalArgumentException.class, () -> session.setDurationMinutes(0));
    }
}
