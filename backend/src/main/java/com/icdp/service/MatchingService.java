package com.icdp.service;

import com.icdp.entity.*;
import com.icdp.repository.JobApplicationRepository;
import com.icdp.repository.MatchResultRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class MatchingService {

    private final JobApplicationRepository jobApplicationRepository;
    private final MatchResultRepository matchResultRepository;

    public MatchingService(
            JobApplicationRepository jobApplicationRepository,
            MatchResultRepository matchResultRepository
    ) {
        this.jobApplicationRepository = jobApplicationRepository;
        this.matchResultRepository = matchResultRepository;
    }

    @Transactional
    public void computeMatches(UUID jobId) {
        List<JobApplication> applications = jobApplicationRepository.findByJobId(jobId);
        
        for (JobApplication app : applications) {
            Job job = app.getJob();
            Resume resume = app.getResume();
            
            // Skills overlapping
            List<Skill> resumeSkills = resume.getSkills();
            List<JobSkill> jobSkills = job.getRequiredSkills();
            
            double totalWeight = 0;
            double matchedWeight = 0;
            List<String> matchedNames = new ArrayList<>();
            List<String> missingNames = new ArrayList<>();
            
            Set<String> resumeSkillNames = new HashSet<>();
            if (resumeSkills != null) {
                resumeSkillNames = resumeSkills.stream()
                        .map(s -> s.getName().toLowerCase())
                        .collect(Collectors.toSet());
            }
            
            if (jobSkills != null) {
                for (JobSkill js : jobSkills) {
                    String skillName = js.getSkill().getName();
                    totalWeight += js.getWeight();
                    if (resumeSkillNames.contains(skillName.toLowerCase())) {
                        matchedWeight += js.getWeight();
                        matchedNames.add(skillName);
                    } else {
                        missingNames.add(skillName);
                    }
                }
            }
            
            double matchPercentage = totalWeight > 0 ? (matchedWeight / totalWeight) * 100 : 0;
            
            int expYears = 0;
            try {
                if (resume.getExperienceJson() != null) {
                    expYears = resume.getExperienceJson().size() * 2;
                }
            } catch (Exception e) {
                expYears = 1;
            }
            
            double expBonus = 0;
            if (job.getMinExperienceYears() > 0) {
                expBonus = Math.min((double) expYears / job.getMinExperienceYears(), 1.0) * 10;
            } else {
                expBonus = 10;
            }
            
            double finalScore = Math.min(matchPercentage * 0.9 + expBonus, 100);
            
            String candidateName = resume.getParsedName() != null ? resume.getParsedName() : app.getCandidate().getFullName();
            String matchedString = matchedNames.isEmpty() ? "none" : String.join(", ", matchedNames);
            String missingString = missingNames.isEmpty() ? "none" : String.join(", ", missingNames);
            
            String aiSummary = String.format(
                "%s matches %.1f%% of required skills. Matched skills: [%s]. Missing required skills: [%s]. They have approximately %d years of experience compared to the %d years requested for this role.",
                candidateName, finalScore, matchedString, missingString, expYears, job.getMinExperienceYears()
            );
            
            MatchResult matchResult = matchResultRepository.findByApplicationId(app.getId())
                    .orElse(new MatchResult());
            
            matchResult.setApplication(app);
            matchResult.setMatchPercentage(Math.round(finalScore * 10.0) / 10.0);
            matchResult.setMatchedSkills(matchedNames);
            matchResult.setMissingSkills(missingNames);
            matchResult.setAiSummary(aiSummary);
            
            matchResultRepository.save(matchResult);
        }
        
        // Calculate ranks
        List<MatchResult> results = matchResultRepository.findByApplicationJobIdOrderByMatchPercentageDesc(jobId);
        for (int i = 0; i < results.size(); i++) {
            MatchResult mr = results.get(i);
            mr.setRankPosition(i + 1);
            matchResultRepository.save(mr);
        }
    }
}
