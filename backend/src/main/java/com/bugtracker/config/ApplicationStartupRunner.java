package com.bugtracker.config;

import com.bugtracker.entity.ERole;
import com.bugtracker.entity.Role;
import com.bugtracker.entity.User;
import com.bugtracker.repository.RoleRepository;
import com.bugtracker.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.HashSet;
import java.util.Set;

@Component
public class ApplicationStartupRunner implements CommandLineRunner {

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder encoder;

    @Override
    public void run(String... args) throws Exception {
        // 1. Seed Roles
        seedRole(ERole.ROLE_ADMIN);
        seedRole(ERole.ROLE_DEVELOPER);
        seedRole(ERole.ROLE_TESTER);

        // 2. Seed Default Users
        seedUser("admin", "admin@bugtracker.com", "admin123", "System Administrator", ERole.ROLE_ADMIN);
        seedUser("developer", "dev@bugtracker.com", "dev123", "John Developer", ERole.ROLE_DEVELOPER);
        seedUser("tester", "tester@bugtracker.com", "test123", "Jane Tester", ERole.ROLE_TESTER);
    }

    private void seedRole(ERole roleName) {
        if (roleRepository.findByName(roleName).isEmpty()) {
            Role role = new Role();
            role.setName(roleName);
            roleRepository.save(role);
            System.out.println("Seeded role: " + roleName);
        }
    }

    private void seedUser(String username, String email, String password, String fullName, ERole roleName) {
        if (!userRepository.existsByUsername(username)) {
            User user = new User(username, email, encoder.encode(password), fullName);
            
            Set<Role> roles = new HashSet<>();
            Role role = roleRepository.findByName(roleName)
                    .orElseThrow(() -> new RuntimeException("Error: Role is not found."));
            roles.add(role);
            user.setRoles(roles);

            userRepository.save(user);
            System.out.println("Seeded user: " + username + " with role: " + roleName);
        }
    }
}
