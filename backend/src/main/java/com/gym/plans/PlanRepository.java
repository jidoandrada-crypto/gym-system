package com.gym.plans;

import java.util.List;
import java.util.Optional;

// The service depends on this contract, so plan storage can be replaced independently.
public interface PlanRepository {
    List<MembershipPlan> findAll();

    Optional<MembershipPlan> findById(String id);
}