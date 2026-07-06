package com.icdp.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.time.ZonedDateTime;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "resumes")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Resume {

    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "file_name", nullable = false)
    private String fileName;

    @Column(name = "file_url")
    private String fileUrl;

    @Column(name = "mime_type", nullable = false)
    private String mimeType;

    @Column(name = "raw_text", columnDefinition = "TEXT")
    private String rawText;

    @Column(name = "parsed_name")
    private String parsedName;

    @Column(name = "parsed_email")
    private String parsedEmail;

    @Column(name = "parsed_phone")
    private String parsedPhone;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "education_json")
    private List<Object> educationJson;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "experience_json")
    private List<Object> experienceJson;

    @Column(nullable = false)
    private String status = "PROCESSING"; // PROCESSING, PARSED, FAILED

    @Column(name = "uploaded_at", nullable = false)
    private ZonedDateTime uploadedAt;

    @ManyToMany
    @JoinTable(
        name = "resume_skills",
        joinColumns = @JoinColumn(name = "resume_id"),
        inverseJoinColumns = @JoinColumn(name = "skill_id")
    )
    private List<Skill> skills;

    @PrePersist
    protected void onCreate() {
        if (id == null) {
            id = UUID.randomUUID();
        }
        if (uploadedAt == null) {
            uploadedAt = ZonedDateTime.now();
        }
    }
}
