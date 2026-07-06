# REST API Specification

This document details the REST APIs implemented in the ICDP backend server. All endpoints are prefixed with `/api`. All endpoints except registration/login require a valid JWT bearer token in the `Authorization` header.

---

## 1. Authentication Endpoints

### Register User
* **Method & Endpoint**: `POST /api/auth/register`
* **Access**: Public
* **Request Body**:
  ```json
  {
    "email": "candidate@example.com",
    "password": "Password123!",
    "fullName": "Jane Doe",
    "role": "CANDIDATE" 
  }
  ```
  *(Valid roles are `CANDIDATE` and `RECRUITER`)*
* **Success Response (201 Created)**:
  ```json
  {
    "id": "e45f95b5-77bd-4227-991f-273641ad5c29",
    "email": "candidate@example.com",
    "fullName": "Jane Doe",
    "role": "CANDIDATE",
    "createdAt": "2026-06-02T16:40:00.000Z"
  }
  ```

### Login User
* **Method & Endpoint**: `POST /api/auth/login`
* **Access**: Public
* **Request Body**:
  ```json
  {
    "email": "candidate@example.com",
    "password": "Password123!"
  }
  ```
* **Success Response (200 OK)**:
  ```json
  {
    "token": "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJjYW5kaWRhdGVAZXhhbXBsZS5jb20iLCJyb2xlIjoiQ0FORElEQVRFIiwiaWF0IjoxNzE3MzI3MjAwLCJleHAiOjE3MTc0MTM2MDB9...",
    "email": "candidate@example.com",
    "fullName": "Jane Doe",
    "role": "CANDIDATE"
  }
  ```

### Get Current User Profile
* **Method & Endpoint**: `GET /api/auth/me`
* **Access**: Authenticated (`CANDIDATE` or `RECRUITER`)
* **Success Response (200 OK)**:
  ```json
  {
    "id": "e45f95b5-77bd-4227-991f-273641ad5c29",
    "email": "candidate@example.com",
    "fullName": "Jane Doe",
    "role": "CANDIDATE"
  }
  ```

---

## 2. Resume & Parsing Endpoints

### Upload and Parse Resume
* **Method & Endpoint**: `POST /api/resumes/upload`
* **Access**: Candidate (`ROLE_CANDIDATE`)
* **Request Type**: `multipart/form-data`
* **Parameters**:
  - `file`: PDF/DOCX resume file (binary)
* **Success Response (202 Accepted)**:
  ```json
  {
    "resumeId": "d3b07384-d113-4a0e-92fb-d0b135a50788",
    "fileName": "Jane_Doe_Resume.pdf",
    "status": "PROCESSING",
    "message": "Resume uploaded successfully, parsing in progress."
  }
  ```

### Fetch Resume Parsing Results
* **Method & Endpoint**: `GET /api/resumes/{id}`
* **Access**: Candidate (Owner) / Recruiter (Admin)
* **Success Response (200 OK)**:
  ```json
  {
    "id": "d3b07384-d113-4a0e-92fb-d0b135a50788",
    "fileName": "Jane_Doe_Resume.pdf",
    "status": "PARSED",
    "parsedName": "Jane Doe",
    "parsedEmail": "jane.doe@example.com",
    "parsedPhone": "+1-555-0199",
    "skills": ["Java", "Spring Boot", "React", "TypeScript", "PostgreSQL"],
    "education": [
      {
        "degree": "B.S. Computer Science",
        "institution": "State University",
        "year": "2022"
      }
    ],
    "experience": [
      {
        "role": "Software Engineer",
        "company": "Tech Corp",
        "duration": "2 years",
        "description": "Full-stack development using Spring Boot and React."
      }
    ],
    "uploadedAt": "2026-06-02T16:42:00.000Z"
  }
  ```

### Get AI Resume Improvement Insights
* **Method & Endpoint**: `GET /api/resumes/{id}/insights`
* **Access**: Candidate (Owner)
* **Success Response (200 OK)**:
  ```json
  {
    "resumeId": "d3b07384-d113-4a0e-92fb-d0b135a50788",
    "missingSkills": ["Docker", "Kubernetes", "CI/CD"],
    "missingKeywords": ["Microservices", "REST API optimization"],
    "improvementSuggestions": "Consider detailing your deployment workflows. Adding cloud configuration keywords like AWS or Docker will increase relevance scores for enterprise profiles.",
    "generatedAt": "2026-06-02T16:43:00.000Z"
  }
  ```

---

## 3. Jobs Management Endpoints

### Create Job Posting
* **Method & Endpoint**: `POST /api/jobs`
* **Access**: Recruiter (`ROLE_RECRUITER`)
* **Request Body**:
  ```json
  {
    "title": "Senior Java Developer",
    "description": "Looking for a seasoned backend engineer with Spring Boot expertise.",
    "minExperienceYears": 5,
    "location": "Remote / New York",
    "requiredSkills": [
      { "name": "Java", "weight": 2.0 },
      { "name": "Spring Boot", "weight": 2.0 },
      { "name": "Docker", "weight": 1.0 },
      { "name": "PostgreSQL", "weight": 1.0 }
    ]
  }
  ```
* **Success Response (201 Created)**:
  ```json
  {
    "id": "c7a8b411-4770-4d4b-ae84-63327d7f9999",
    "title": "Senior Java Developer",
    "status": "OPEN",
    "createdAt": "2026-06-02T16:45:00.000Z"
  }
  ```

### List Jobs
* **Method & Endpoint**: `GET /api/jobs`
* **Access**: Authenticated
* **Params (Optional)**: `?status=OPEN`
* **Success Response (200 OK)**:
  ```json
  [
    {
      "id": "c7a8b411-4770-4d4b-ae84-63327d7f9999",
      "title": "Senior Java Developer",
      "location": "Remote / New York",
      "minExperienceYears": 5,
      "status": "OPEN"
    }
  ]
  ```

---

## 4. Application & Matching Endpoints

### Apply for Job
* **Method & Endpoint**: `POST /api/jobs/{id}/apply`
* **Access**: Candidate (`ROLE_CANDIDATE`)
* **Request Body**:
  ```json
  {
    "resumeId": "d3b07384-d113-4a0e-92fb-d0b135a50788"
  }
  ```
* **Success Response (200 OK)**:
  ```json
  {
    "applicationId": "f9011de3-92f7-410a-8bf8-23ab634d2844",
    "jobId": "c7a8b411-4770-4d4b-ae84-63327d7f9999",
    "status": "APPLIED",
    "appliedAt": "2026-06-02T16:46:00.000Z"
  }
  ```

### Compute Match and Rankings (Trigger Matching)
* **Method & Endpoint**: `POST /api/jobs/{id}/match`
* **Access**: Recruiter (`ROLE_RECRUITER`)
* **Success Response (200 OK)**:
  ```json
  {
    "jobId": "c7a8b411-4770-4d4b-ae84-63327d7f9999",
    "status": "SUCCESS",
    "message": "Computed score rankings for 12 applications."
  }
  ```

### Get Ranked Candidates
* **Method & Endpoint**: `GET /api/jobs/{id}/candidates/ranked`
* **Access**: Recruiter (`ROLE_RECRUITER`)
* **Success Response (200 OK)**:
  ```json
  [
    {
      "applicationId": "f9011de3-92f7-410a-8bf8-23ab634d2844",
      "candidateName": "Jane Doe",
      "matchPercentage": 87.5,
      "rankPosition": 1,
      "matchedSkills": ["Java", "Spring Boot", "PostgreSQL"],
      "missingSkills": ["Docker"],
      "aiSummary": "Jane is a strong Java Backend Engineer with substantial experience building REST endpoints and integrating databases. She is missing Docker experience, but she covers all primary language and database requirements."
    }
  ]
  ```

---

## 5. Analytics Dashboard Endpoints

### Get Recruiter Dashboard Stats
* **Method & Endpoint**: `GET /api/analytics/dashboard`
* **Access**: Recruiter (`ROLE_RECRUITER`)
* **Success Response (200 OK)**:
  ```json
  {
    "totalJobs": 5,
    "totalApplications": 42,
    "averageMatchScore": 73.4,
    "topSkillsRequested": [
      { "skillName": "Java", "count": 4 },
      { "skillName": "React", "count": 3 },
      { "skillName": "Docker", "count": 3 }
    ],
    "matchDistribution": {
      "excellent": 8,
      "good": 15,
      "average": 12,
      "poor": 7
    }
  }
  ```
