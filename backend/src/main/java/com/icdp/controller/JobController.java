package com.icdp.controller;

import com.icdp.dto.request.JobRequest;
import com.icdp.entity.*;
import com.icdp.repository.*;
import com.icdp.service.MatchingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/jobs")
public class JobController {

    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final SkillRepository skillRepository;
    private final JobApplicationRepository jobApplicationRepository;
    private final ResumeRepository resumeRepository;
    private final MatchResultRepository matchResultRepository;
    private final MatchingService matchingService;

    public JobController(
            JobRepository jobRepository,
            UserRepository userRepository,
            SkillRepository skillRepository,
            JobApplicationRepository jobApplicationRepository,
            ResumeRepository resumeRepository,
            MatchResultRepository matchResultRepository,
            MatchingService matchingService
    ) {
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
        this.skillRepository = skillRepository;
        this.jobApplicationRepository = jobApplicationRepository;
        this.resumeRepository = resumeRepository;
        this.matchResultRepository = matchResultRepository;
        this.matchingService = matchingService;
    }

    @PostMapping
    public ResponseEntity<?> createJob(@Valid @RequestBody JobRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User recruiter = userRepository.findByEmail(auth.getName()).orElse(null);
        if (recruiter == null || !"RECRUITER".equals(recruiter.getRole())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Only recruiters can post jobs");
        }

        Job job = Job.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .minExperienceYears(request.getMinExperienceYears())
                .location(request.getLocation())
                .recruiter(recruiter)
                .status("OPEN")
                .build();

        Job savedJob = jobRepository.save(job);

        // Associate skills
        if (request.getRequiredSkills() != null) {
            List<JobSkill> jobSkills = request.getRequiredSkills().stream().map(reqSkill -> {
                Skill skill = skillRepository.findByNameIgnoreCase(reqSkill.getName())
                        .orElseGet(() -> {
                            Skill newSkill = Skill.builder()
                                    .name(reqSkill.getName())
                                    .category("Technical")
                                    .build();
                            return skillRepository.save(newSkill);
                        });

                return JobSkill.builder()
                        .id(new JobSkillId(savedJob.getId(), skill.getId()))
                        .job(savedJob)
                        .skill(skill)
                        .weight(reqSkill.getWeight())
                        .build();
            }).collect(Collectors.toList());

            savedJob.setRequiredSkills(jobSkills);
            jobRepository.save(savedJob);
        }

        Map<String, Object> response = new HashMap<>();
        response.put("id", savedJob.getId());
        response.put("title", savedJob.getTitle());
        response.put("status", savedJob.getStatus());
        response.put("createdAt", savedJob.getCreatedAt().toString());

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<?> listJobs() {
        List<Job> jobs = jobRepository.findAll();
        List<Map<String, Object>> response = jobs.stream().map(job -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", job.getId());
            map.put("title", job.getTitle());
            map.put("description", job.getDescription());
            map.put("minExperienceYears", job.getMinExperienceYears());
            map.put("location", job.getLocation());
            map.put("status", job.getStatus());
            map.put("createdAt", job.getCreatedAt().toString());
            
            if (job.getRequiredSkills() != null) {
                map.put("requiredSkills", job.getRequiredSkills().stream().map(js -> {
                    Map<String, Object> sMap = new HashMap<>();
                    sMap.put("name", js.getSkill().getName());
                    sMap.put("weight", js.getWeight());
                    return sMap;
                }).collect(Collectors.toList()));
            }
            return map;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }

    @GetMapping("/my-applications")
    public ResponseEntity<?> getMyApplications() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User candidate = userRepository.findByEmail(auth.getName()).orElse(null);
        if (candidate == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }

        List<JobApplication> applications = jobApplicationRepository.findByCandidateId(candidate.getId());
        List<Map<String, Object>> response = applications.stream().map(app -> {
            Map<String, Object> map = new HashMap<>();
            map.put("applicationId", app.getId());
            map.put("jobId", app.getJob().getId());
            map.put("jobTitle", app.getJob().getTitle());
            map.put("jobLocation", app.getJob().getLocation());
            map.put("resumeFileName", app.getResume().getFileName());
            map.put("status", app.getStatus());
            map.put("appliedAt", app.getAppliedAt().toString());

            // Look up match percentage if available
            Optional<MatchResult> matchResult = matchResultRepository.findByApplicationId(app.getId());
            if (matchResult.isPresent()) {
                map.put("matchPercentage", matchResult.get().getMatchPercentage());
            } else {
                map.put("matchPercentage", null);
            }

            return map;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/apply")
    public ResponseEntity<?> applyForJob(@PathVariable UUID id, @RequestBody Map<String, UUID> request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User candidate = userRepository.findByEmail(auth.getName()).orElse(null);
        if (candidate == null || !"CANDIDATE".equals(candidate.getRole())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Only candidates can apply for jobs");
        }

        Job job = jobRepository.findById(id).orElse(null);
        if (job == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Job not found");
        }

        UUID resumeId = request.get("resumeId");
        if (resumeId == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("resumeId is required");
        }

        Resume resume = resumeRepository.findById(resumeId).orElse(null);
        if (resume == null || !resume.getUser().getId().equals(candidate.getId())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid resume selected");
        }

        Optional<JobApplication> existing = jobApplicationRepository.findByJobIdAndCandidateId(id, candidate.getId());
        if (existing.isPresent()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("You have already applied for this job");
        }

        JobApplication application = JobApplication.builder()
                .job(job)
                .candidate(candidate)
                .resume(resume)
                .status("APPLIED")
                .build();

        JobApplication savedApp = jobApplicationRepository.save(application);

        // Pre-compute match score
        try {
            matchingService.computeMatches(job.getId());
        } catch (Exception e) {
            // Log matching error but allow application submission
            System.err.println("Pre-computation matching failed: " + e.getMessage());
        }

        Map<String, Object> response = new HashMap<>();
        response.put("applicationId", savedApp.getId());
        response.put("jobId", savedApp.getJob().getId());
        response.put("status", savedApp.getStatus());
        response.put("appliedAt", savedApp.getAppliedAt().toString());

        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/match")
    public ResponseEntity<?> triggerMatch(@PathVariable UUID id) {
        Job job = jobRepository.findById(id).orElse(null);
        if (job == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Job not found");
        }
        
        try {
            matchingService.computeMatches(id);
            Map<String, String> response = new HashMap<>();
            response.put("jobId", id.toString());
            response.put("status", "SUCCESS");
            response.put("message", "Rankings successfully computed");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(e.getMessage());
        }
    }

    @GetMapping("/{id}/candidates/ranked")
    public ResponseEntity<?> getRankedCandidates(@PathVariable UUID id) {
        List<MatchResult> results = matchResultRepository.findByApplicationJobIdOrderByMatchPercentageDesc(id);
        
        List<Map<String, Object>> response = results.stream().map(res -> {
            Map<String, Object> map = new HashMap<>();
            map.put("applicationId", res.getApplication().getId());
            map.put("candidateName", res.getApplication().getResume().getParsedName() != null ? 
                    res.getApplication().getResume().getParsedName() : res.getApplication().getCandidate().getFullName());
            map.put("matchPercentage", res.getMatchPercentage());
            map.put("rankPosition", res.getRankPosition());
            map.put("matchedSkills", res.getMatchedSkills());
            map.put("missingSkills", res.getMissingSkills());
            map.put("aiSummary", res.getAiSummary());
            return map;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }
}
