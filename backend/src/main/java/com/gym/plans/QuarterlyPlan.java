package com.gym.plans;

import java.math.BigDecimal;
import java.util.List;

public final class QuarterlyPlan extends MembershipPlan {
    public QuarterlyPlan() {
        super("quarterly", "Quarterly Plan", new BigDecimal("4500.00"),
                List.of("Full gym access", "Valid for three months"));
    }

    @Override
    public int getDurationMonths() {
        return 3;
    }

    @Override
    public String getType() {
        return "QUARTERLY";
    }
}
