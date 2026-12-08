package com.gym.plans;

import java.math.BigDecimal;
import java.util.List;

public final class MonthlyPlan extends MembershipPlan {
    public MonthlyPlan() {
        super("monthly", "Monthly Plan", new BigDecimal("1500.00"),
                List.of("Full gym access", "Valid for one month"));
    }

    @Override
    public int getDurationMonths() {
        return 1;
    }

    @Override
    public String getType() {
        return "MONTHLY";
    }
}