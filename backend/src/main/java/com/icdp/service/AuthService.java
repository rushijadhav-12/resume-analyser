package com.icdp.service;

import com.icdp.dto.request.LoginRequest;
import com.icdp.dto.request.RegisterRequest;
import com.icdp.dto.response.AuthResponse;
import com.icdp.entity.CandidateProfile;
import com.icdp.entity.RecruiterProfile;
import com.icdp.entity.User;
import com.icdp.repository.CandidateProfileRepository;
import com.icdp.repository.RecruiterProfileRepository;
import com.icdp.repository.UserRepository;
import com.icdp.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final RecruiterProfileRepository recruiterProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final UserDetailsService userDetailsService;

    public AuthService(
            UserRepository userRepository,
            CandidateProfileRepository candidateProfileRepository,
            RecruiterProfileRepository recruiterProfileRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            AuthenticationManager authenticationManager,
            UserDetailsService userDetailsService
    ) {
        this.userRepository = userRepository;
        this.candidateProfileRepository = candidateProfileRepository;
        this.recruiterProfileRepository = recruiterProfileRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
        this.userDetailsService = userDetailsService;
    }

    @Transactional
    public void register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email is already registered");
        }

        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName())
                .role(request.getRole().toUpperCase())
                .enabled(true)
                .build();

        User savedUser = userRepository.save(user);

        if ("CANDIDATE".equalsIgnoreCase(request.getRole())) {
            CandidateProfile candidateProfile = CandidateProfile.builder()
                    .user(savedUser)
                    .build();
            candidateProfileRepository.save(candidateProfile);
        } else if ("RECRUITER".equalsIgnoreCase(request.getRole())) {
            RecruiterProfile recruiterProfile = RecruiterProfile.builder()
                    .user(savedUser)
                    .build();
            recruiterProfileRepository.save(recruiterProfile);
        } else {
            throw new IllegalArgumentException("Invalid role selected");
        }
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()
                )
        );

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());
        String token = jwtService.generateToken(userDetails, user.getRole());

        return AuthResponse.builder()
                .token(token)
                .email(user.getEmail())
                .fullName(user.getFullName())
                .role(user.getRole())
                .build();
    }
}
