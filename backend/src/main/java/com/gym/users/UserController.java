package com.gym.users;

import com.gym.plans.PlanService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/members")
public class UserController {
    private final UserRepository userRepository;
    private final PlanService planService;

    public UserController(UserRepository userRepository, PlanService planService) {
        this.userRepository = userRepository;
        this.planService = planService;
    }

    @GetMapping
    public List<MemberDto> getMembers() {
        return userRepository.findAllMembers().stream()
                .map(member -> new MemberDto(
                        member.getId(),
                        member.getFullName(),
                        member.getRole(),
                        member.getMembershipPlanId(),
                        planService.getPlan(member.getMembershipPlanId()).getName()))
                .toList();
    }
}