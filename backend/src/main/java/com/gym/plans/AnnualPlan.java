package com.gym.plans;

import java.math.BigDecimal;
import java.util.List;

public final class AnnualPlan extends MembershipPlan {
    public AnnualPlan() {
        super("annual", "Annual Plan", new BigDecimal("12000.00"),
                List.of("Full gym access", "Valid for twelve months"));
    }

    @Override
    public int getDurationMonths() {
        return 12;
    }

    @Override
    public String getType() {
        return "ANNUAL";
    }
}