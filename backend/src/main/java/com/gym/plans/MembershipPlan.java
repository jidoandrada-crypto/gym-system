package com.gym.plans;

import java.math.BigDecimal;
import java.util.List;

// Services can work with this shared plan contract without knowing each plan's term.
public abstract class MembershipPlan {
    private final String id;
    private final String name;
    private final BigDecimal price;
    private final List<String> benefits;

    protected MembershipPlan(String id, String name, BigDecimal price, List<String> benefits) {
        if (price == null || price.signum() <= 0) {
            throw new IllegalArgumentException("Plan price must be greater than zero");
        }
        this.id = id;
        this.name = name;
        this.price = price;
        this.benefits = List.copyOf(benefits);
    }

    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public List<String> getBenefits() {
        return benefits;
    }

    public abstract int getDurationMonths();

    public abstract String getType();
}