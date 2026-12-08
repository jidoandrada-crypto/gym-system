package com.gym.users;

import org.springframework.stereotype.Repository;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Repository
public class UserRepository {
    private final Map<String, User> users = new LinkedHashMap<>();

    public UserRepository() {
        add(new Member("M1001", "Gia Perez", "monthly"));
        add(new Member("M1002", "Martin Santos", "annual"));
        add(new Member("M1003", "Dennis Gannulo", "monthly"));
        add(new Member("M1004", "Ray Santos", "quarterly"));
        add(new Member("M1005", "Jean Dexter", "monthly"));
        add(new Member("M1006", "Julius Bellisario", "monthly"));
        add(new Trainer("T2001", "Amanda Reyes", "Strength"));
        add(new Trainer("T2002", "Leo Ramos", "Conditioning"));
    }

    public List<Member> findAllMembers() {
        return users.values().stream()
                .filter(Member.class::isInstance)
                .map(Member.class::cast)
                .toList();
    }

    public Optional<Member> findMember(String id) {
        User user = users.get(id);
        return user instanceof Member member ? Optional.of(member) : Optional.empty();
    }

    public Optional<Trainer> findTrainer(String id) {
        User user = users.get(id);
        return user instanceof Trainer trainer ? Optional.of(trainer) : Optional.empty();
    }

    private void add(User user) {
        users.put(user.getId(), user);
    }
}