package com.gym.plans;

import org.springframework.stereotype.Repository;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Repository
public class InMemoryPlanRepository implements PlanRepository {
    private final Map<String, MembershipPlan> plans = new LinkedHashMap<>();

    public InMemoryPlanRepository() {
        // These sample plans keep the app usable without a database.
        save(new MonthlyPlan());
        save(new QuarterlyPlan());
        save(new AnnualPlan());
    }

    @Override
    public List<MembershipPlan> findAll() {
        return List.copyOf(plans.values());
    }

    @Override
    public Optional<MembershipPlan> findById(String id) {
        return Optional.ofNullable(plans.get(id));
    }

    private void save(MembershipPlan plan) {
        plans.put(plan.getId(), plan);
    }
}
