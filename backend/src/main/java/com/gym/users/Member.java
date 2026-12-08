package com.gym.users;

// A member adds a plan to the shared user identity.
public final class Member extends User {
    private String membershipPlanId;

    public Member(String id, String fullName, String membershipPlanId) {
        super(id, fullName);
        if (membershipPlanId == null || membershipPlanId.isBlank()) {
            throw new IllegalArgumentException("A membership plan is required");
        }
        this.membershipPlanId = membershipPlanId;
    }

    public String getMembershipPlanId() {
        return membershipPlanId;
    }

    // Keep plan changes valid without exposing the rest of the user's state.
    public void setMembershipPlanId(String membershipPlanId) {
        if (membershipPlanId == null || membershipPlanId.isBlank()) {
            throw new IllegalArgumentException("A membership plan is required");
        }
        this.membershipPlanId = membershipPlanId;
    }

    @Override
    public String getRole() {
        return "MEMBER";
    }
}