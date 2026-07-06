package com.icdp.entity;

import jakarta.persistence.Embeddable;
import lombok.*;
import java.io.Serializable;
import java.util.UUID;

@Embeddable
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JobSkillId implements Serializable {
    private UUID jobId;
    private UUID skillId;
}
