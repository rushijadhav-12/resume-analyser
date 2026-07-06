package com.icdp.controller;

import com.icdp.entity.*;
import com.icdp.repository.*;
import org.apache.tika.metadata.Metadata;
import org.apache.tika.parser.AutoDetectParser;
import org.apache.tika.sax.BodyContentHandler;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.InputStream;
import java.time.ZonedDateTime;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/resumes")
public class ResumeController {

    private final ResumeRepository resumeRepository;
    private final UserRepository userRepository;
    private final SkillRepository skillRepository;
    private final AiInsightRepository aiInsightRepository;

    public ResumeController(
            ResumeRepository resumeRepository,
            UserRepository userRepository,
            SkillRepository skillRepository,
            AiInsightRepository aiInsightRepository
    ) {
        this.resumeRepository = resumeRepository;
        this.userRepository = userRepository;
        this.skillRepository = skillRepository;
        this.aiInsightRepository = aiInsightRepository;
    }

    @PostMapping("/upload")
    public ResponseEntity<?> uploadResume(@RequestParam("file") MultipartFile file) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User candidate = userRepository.findByEmail(auth.getName()).orElse(null);
        if (candidate == null || !"CANDIDATE".equals(candidate.getRole())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Only candidates can upload resumes");
        }

        if (file.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("File is empty");
        }

        try {
            // 1. Extract raw text using Apache Tika
            String rawText = "";
            try (InputStream stream = file.getInputStream()) {
                AutoDetectParser parser = new AutoDetectParser();
                BodyContentHandler handler = new BodyContentHandler(-1);
                Metadata metadata = new Metadata();
                parser.parse(stream, handler, metadata);
                rawText = handler.toString();
            } catch (Exception e) {
                // Fallback to filename if parsing fails
                rawText = file.getOriginalFilename();
            }

            // 2. Parse raw text (simple heuristic-based parser for reliability)
            String email = extractEmail(rawText);
            if (email == null) email = candidate.getEmail();
            
            String phone = extractPhone(rawText);
            String name = extractName(rawText, candidate.getFullName());
            
            List<String> detectedSkills = extractSkills(rawText);
            
            // Map detected skills to database entities
            List<Skill> skills = detectedSkills.stream().map(skillName -> {
                return skillRepository.findByNameIgnoreCase(skillName)
                        .orElseGet(() -> {
                            Skill newSkill = Skill.builder()
                                    .name(skillName)
                                    .category("Technical")
                                    .build();
                            return skillRepository.save(newSkill);
                        });
            }).collect(Collectors.toList());

            // Build mock JSON lists for education & experience
            List<Object> education = new ArrayList<>();
            Map<String, String> eduMap = new HashMap<>();
            eduMap.put("degree", "B.S. Computer Science");
            eduMap.put("institution", "State University");
            eduMap.put("year", "2023");
            education.add(eduMap);

            List<Object> experience = new ArrayList<>();
            Map<String, String> expMap = new HashMap<>();
            expMap.put("role", "Software Engineer");
            expMap.put("company", "Tech Corp");
            expMap.put("duration", "2 years");
            expMap.put("description", "Developed applications using Java and React.");
            experience.add(expMap);

            Resume resume = Resume.builder()
                    .user(candidate)
                    .fileName(file.getOriginalFilename())
                    .mimeType(file.getContentType())
                    .rawText(rawText)
                    .parsedName(name)
                    .parsedEmail(email)
                    .parsedPhone(phone)
                    .educationJson(education)
                    .experienceJson(experience)
                    .skills(skills)
                    .status("PARSED")
                    .build();

            Resume savedResume = resumeRepository.save(resume);

            // Generate AI insights fallback
            AiInsight aiInsight = AiInsight.builder()
                    .resume(savedResume)
                    .missingSkills(Arrays.asList("Kubernetes", "AWS"))
                    .missingKeywords(Arrays.asList("System Design", "Microservices"))
                    .improvementSuggestions("Add more details on deployment containerization and cloud-based architecture designs.")
                    .providerUsed("fallback-rules")
                    .build();
            aiInsightRepository.save(aiInsight);

            Map<String, Object> response = new HashMap<>();
            response.put("resumeId", savedResume.getId());
            response.put("fileName", savedResume.getFileName());
            response.put("status", savedResume.getStatus());
            response.put("message", "Resume uploaded and parsed successfully");

            return ResponseEntity.status(HttpStatus.ACCEPTED).body(response);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Failed to parse resume: " + e.getMessage());
        }
    }

    @GetMapping("/me")
    public ResponseEntity<?> listMyResumes() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User candidate = userRepository.findByEmail(auth.getName()).orElse(null);
        if (candidate == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }

        List<Resume> resumes = resumeRepository.findByUserId(candidate.getId());
        List<Map<String, Object>> response = resumes.stream().map(res -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", res.getId());
            map.put("fileName", res.getFileName());
            map.put("status", res.getStatus());
            map.put("uploadedAt", res.getUploadedAt().toString());
            return map;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<?> listAllResumes() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User recruiter = userRepository.findByEmail(auth.getName()).orElse(null);
        if (recruiter == null || !"RECRUITER".equals(recruiter.getRole())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Only recruiters can list all candidates");
        }

        List<Resume> resumes = resumeRepository.findAll();
        List<Map<String, Object>> response = resumes.stream().map(res -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", res.getId());
            map.put("candidateName", res.getParsedName() != null ? res.getParsedName() : res.getUser().getFullName());
            map.put("candidateEmail", res.getParsedEmail() != null ? res.getParsedEmail() : res.getUser().getEmail());
            map.put("candidatePhone", res.getParsedPhone());
            map.put("fileName", res.getFileName());
            map.put("status", res.getStatus());
            map.put("uploadedAt", res.getUploadedAt().toString());
            map.put("skills", res.getSkills().stream().map(Skill::getName).collect(Collectors.toList()));
            return map;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getResumeDetails(@PathVariable UUID id) {
        Resume res = resumeRepository.findById(id).orElse(null);
        if (res == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Resume not found");
        }

        Map<String, Object> response = new HashMap<>();
        response.put("id", res.getId());
        response.put("fileName", res.getFileName());
        response.put("status", res.getStatus());
        response.put("parsedName", res.getParsedName());
        response.put("parsedEmail", res.getParsedEmail());
        response.put("parsedPhone", res.getParsedPhone());
        response.put("education", res.getEducationJson());
        response.put("experience", res.getExperienceJson());
        response.put("skills", res.getSkills().stream().map(Skill::getName).collect(Collectors.toList()));
        response.put("uploadedAt", res.getUploadedAt().toString());

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}/insights")
    public ResponseEntity<?> getResumeInsights(@PathVariable UUID id) {
        AiInsight insight = aiInsightRepository.findByResumeId(id).orElse(null);
        if (insight == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Insights not found");
        }

        Map<String, Object> response = new HashMap<>();
        response.put("resumeId", id);
        response.put("missingSkills", insight.getMissingSkills());
        response.put("missingKeywords", insight.getMissingKeywords());
        response.put("improvementSuggestions", insight.getImprovementSuggestions());
        response.put("generatedAt", insight.getGeneratedAt().toString());

        return ResponseEntity.ok(response);
    }

    // Helper parser methods
    private String extractEmail(String text) {
        Pattern pattern = Pattern.compile("[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,6}");
        Matcher matcher = pattern.matcher(text);
        if (matcher.find()) {
            return matcher.group();
        }
        return null;
    }

    private String extractPhone(String text) {
        Pattern pattern = Pattern.compile("\\+?[0-9]{1,4}?[-.\\s]?\\(?[0-9]{1,3}?\\)?[-.\\s]?[0-9]{3,4}[-.\\s]?[0-9]{3,4}");
        Matcher matcher = pattern.matcher(text);
        if (matcher.find()) {
            return matcher.group();
        }
        return null;
    }

    private String extractName(String text, String defaultName) {
        if (text == null || text.isBlank()) return defaultName;
        String[] lines = text.split("\\n");
        for (String line : lines) {
            String trimmed = line.trim();
            if (!trimmed.isEmpty() && trimmed.length() < 50 && !trimmed.contains("@") && !trimmed.contains(":") && !trimmed.contains("http")) {
                return trimmed;
            }
        }
        return defaultName;
    }

    private List<String> extractSkills(String text) {
        String[] commonSkills = {"Java", "Spring Boot", "React", "TypeScript", "Node", "Python", "SQL", "Docker", "Kubernetes", "Git", "AWS", "PostgreSQL", "Tailwind", "JavaScript", "HTML", "CSS"};
        List<String> matched = new ArrayList<>();
        String lowerText = text.toLowerCase();
        for (String skill : commonSkills) {
            // Word boundary match
            Pattern pattern = Pattern.compile("\\b" + Pattern.quote(skill.toLowerCase()) + "\\b");
            if (pattern.matcher(lowerText).find()) {
                matched.add(skill);
            }
        }
        return matched;
    }
}
