package com.icdp.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.List;

@lombok.Data
public class JobRequest {

    @NotBlank(message = "Job title is required")
    private String title;

    @NotBlank(message = "Job description is required")
    private String description;

    private int minExperienceYears = 0;

    private String location;

    private List<SkillWeightRequest> requiredSkills;

    @lombok.Data
    public static class SkillWeightRequest {
        @NotBlank
        private String name;
        private double weight = 1.0;
    }
}
