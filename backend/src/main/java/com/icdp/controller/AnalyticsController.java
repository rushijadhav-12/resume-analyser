package com.icdp.controller;

import com.icdp.entity.*;
import com.icdp.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private final JobRepository jobRepository;
    private final JobApplicationRepository jobApplicationRepository;
    private final MatchResultRepository matchResultRepository;
    private final UserRepository userRepository;

    public AnalyticsController(
            JobRepository jobRepository,
            JobApplicationRepository jobApplicationRepository,
            MatchResultRepository matchResultRepository,
            UserRepository userRepository
    ) {
        this.jobRepository = jobRepository;
        this.jobApplicationRepository = jobApplicationRepository;
        this.matchResultRepository = matchResultRepository;
        this.userRepository = userRepository;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<?> getDashboardStats() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User recruiter = userRepository.findByEmail(auth.getName()).orElse(null);
        if (recruiter == null || !"RECRUITER".equals(recruiter.getRole())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Only recruiters can access dashboard analytics");
        }

        long totalJobs = jobRepository.count();
        long totalApplications = jobApplicationRepository.count();

        List<MatchResult> matchResults = matchResultRepository.findAll();
        double averageMatchScore = 0.0;
        if (!matchResults.isEmpty()) {
            double sum = matchResults.stream().mapToDouble(MatchResult::getMatchPercentage).sum();
            averageMatchScore = sum / matchResults.size();
        }

        // Count top skills requested across jobs
        Map<String, Integer> skillCounts = new HashMap<>();
        List<Job> jobs = jobRepository.findAll();
        for (Job job : jobs) {
            if (job.getRequiredSkills() != null) {
                for (JobSkill js : job.getRequiredSkills()) {
                    String skillName = js.getSkill().getName();
                    skillCounts.put(skillName, skillCounts.getOrDefault(skillName, 0) + 1);
                }
            }
        }

        List<Map<String, Object>> topSkillsRequested = skillCounts.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                .limit(5)
                .map(entry -> {
                    Map<String, Object> item = new HashMap<>();
                    item.put("skillName", entry.getKey());
                    item.put("count", entry.getValue());
                    return item;
                })
                .collect(Collectors.toList());

        // Match distribution
        int excellent = 0; // >= 80
        int good = 0;      // >= 60 && < 80
        int average = 0;   // >= 40 && < 60
        int poor = 0;      // < 40

        for (MatchResult mr : matchResults) {
            double pct = mr.getMatchPercentage();
            if (pct >= 80) {
                excellent++;
            } else if (pct >= 60) {
                good++;
            } else if (pct >= 40) {
                average++;
            } else {
                poor++;
            }
        }

        Map<String, Integer> matchDistribution = new HashMap<>();
        matchDistribution.put("excellent", excellent);
        matchDistribution.put("good", good);
        matchDistribution.put("average", average);
        matchDistribution.put("poor", poor);

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalJobs", totalJobs);
        stats.put("totalApplications", totalApplications);
        stats.put("averageMatchScore", Math.round(averageMatchScore * 10.0) / 10.0);
        stats.put("topSkillsRequested", topSkillsRequested);
        stats.put("matchDistribution", matchDistribution);

        return ResponseEntity.ok(stats);
    }
}
