"""
AI Career Mentor & Continuous Work Monitoring Agent (Python ML Service)
Monitors student progress across Profile, Assessments, Skill Gaps, and Roadmaps,
runs counterfactual skill-gain simulations via Scikit-learn TF-IDF, builds micro-learning
plans, suggests fresh capstone projects & emerging tech, and powers contextual chat.
"""

from __future__ import annotations

from typing import Any, Dict, List

from recommender import CareerRecommender, normalize_token

# Curated micro-learning blueprints for core technical skills
SKILL_LEARNING_GUIDES: Dict[str, Dict[str, Any]] = {
    "deep learning": {
        "study_time": "3–4 Weeks",
        "difficulty": "Intermediate",
        "steps": [
            "Review backpropagation, activation functions, and gradient descent optimization.",
            "Train a CNN image classifier and a fine-tuned Transformer text classifier.",
            "Log training vs validation loss curves and eliminate overfitting using dropout & batch norm.",
        ],
        "micro_task": "Build and evaluate a 3-layer neural network on tabular or text data with >85% validation accuracy.",
    },
    "tensorflow": {
        "study_time": "2–3 Weeks",
        "difficulty": "Intermediate",
        "steps": [
            "Learn tf.data input pipelines and Keras Sequential/Functional APIs.",
            "Build a custom training loop with callbacks (EarlyStopping, ModelCheckpoint).",
            "Export a SavedModel artifact and serve predictions via Flask or FastAPI.",
        ],
        "micro_task": "Export a trained Keras model and build a 40-line inference script returning JSON predictions.",
    },
    "docker": {
        "study_time": "1–2 Weeks",
        "difficulty": "Beginner",
        "steps": [
            "Write multi-stage Dockerfiles for Python Flask and Node.js services.",
            "Orchestrate frontend, backend, ML API, and MySQL together using docker-compose.yml.",
            "Inspect container logs, healthchecks, and environment variable injection.",
        ],
        "micro_task": "Containerize your Flask ML API with a Dockerfile and verify /health responds from the container.",
    },
    "statistics": {
        "study_time": "2 Weeks",
        "difficulty": "Beginner",
        "steps": [
            "Master probability distributions, p-values, confidence intervals, and Bayes theorem.",
            "Practice correlation vs causation, hypothesis testing, and A/B test sizing.",
            "Analyze feature distributions and outlier impact on real Kaggle datasets.",
        ],
        "micro_task": "Run a two-sample t-test and chi-square test on a student placement dataset in a Python notebook.",
    },
    "typescript": {
        "study_time": "2 Weeks",
        "difficulty": "Beginner",
        "steps": [
            "Master interfaces, union types, generics, and strict null checks.",
            "Convert React props, API response payloads, and custom hooks to TypeScript.",
            "Enable strict mode and eliminate all `any` types in a sample dashboard module.",
        ],
        "micro_task": "Type a full REST API client and React state context using strict TypeScript interfaces.",
    },
    "kubernetes": {
        "study_time": "3–4 Weeks",
        "difficulty": "Advanced",
        "steps": [
            "Understand Pods, Deployments, Services, ConfigMaps, and Ingress routing.",
            "Deploy a containerized microservice locally using Minikube or Kind.",
            "Configure liveness probes and Horizontal Pod Autoscaling (HPA).",
        ],
        "micro_task": "Write Deployment + Service YAML manifests for a 2-replica API with rolling updates.",
    },
    "system design": {
        "study_time": "3–4 Weeks",
        "difficulty": "Advanced",
        "steps": [
            "Study load balancers, caching (Redis), SQL indexing, sharding, and message queues.",
            "Design 4 canonical architectures: URL shortener, Notification service, Chat, Recommender.",
            "Practice estimating QPS, storage sizing, and bottleneck tradeoffs aloud.",
        ],
        "micro_task": "Draw an end-to-end architecture diagram for a 100K-student AI Career Portal with caching.",
    },
    "aws": {
        "study_time": "3 Weeks",
        "difficulty": "Intermediate",
        "steps": [
            "Configure IAM least-privilege roles, VPC subnets, and security groups.",
            "Deploy a web app on EC2/ECS backed by RDS MySQL and S3 static hosting.",
            "Add CloudWatch alarms and budget alerts for cost governance.",
        ],
        "micro_task": "Architect a 3-tier VPC diagram with public load balancer and private RDS subnet.",
    },
    "pandas": {
        "study_time": "1–2 Weeks",
        "difficulty": "Beginner",
        "steps": [
            "Practice vectorized filtering, groupby aggregations, pivot tables, and merges.",
            "Handle missing values, duplicate records, and datetime feature extraction.",
            "Profile memory usage and chain clean transformation pipelines.",
        ],
        "micro_task": "Build a clean exploratory data analysis notebook answering 5 placement trend questions.",
    },
    "power bi": {
        "study_time": "2 Weeks",
        "difficulty": "Beginner",
        "steps": [
            "Model clean star-schema relationships between fact and dimension tables.",
            "Write DAX measures (CALCULATE, YoY Growth, Running Totals).",
            "Design interactive drill-through executive dashboards with clear visual hierarchy.",
        ],
        "micro_task": "Build a 2-page interactive campus placement & skill-gap KPI dashboard.",
    },
    "ethical hacking": {
        "study_time": "3 Weeks",
        "difficulty": "Intermediate",
        "steps": [
            "Learn reconnaissance, port scanning, and OWASP Top 10 web vulnerability mechanics.",
            "Practice safe exploitation and remediation inside TryHackMe or OWASP Juice Shop.",
            "Write structured vulnerability assessment reports with CVSS severity & fixes.",
        ],
        "micro_task": "Complete 3 OWASP Top 10 lab challenges and document exact code-level mitigations.",
    },
    "apache spark": {
        "study_time": "3 Weeks",
        "difficulty": "Intermediate",
        "steps": [
            "Understand Spark RDDs vs DataFrames, lazy evaluation, and shuffling.",
            "Write PySpark ETL transformations reading/writing partitioned Parquet files.",
            "Tune Spark joins and inspect DAG execution plans in Spark UI.",
        ],
        "micro_task": "Build a PySpark job aggregating 1M+ synthetic event rows into daily Parquet summaries.",
    },
    "figma": {
        "study_time": "2 Weeks",
        "difficulty": "Beginner",
        "steps": [
            "Master Auto Layout, constraints, color/typography variables, and component variants.",
            "Create an accessible multi-screen wireframe and clickable user flow prototype.",
            "Test contrast ratios (WCAG AA) and refine micro-interactions.",
        ],
        "micro_task": "Design a responsive 3-screen mobile + desktop dashboard prototype using design tokens.",
    },
}

# Emerging technologies & fresh project ideation mapped by career slug
INNOVATION_CATALOG: Dict[str, Dict[str, Any]] = {
    "ai-ml-engineer": {
        "emerging_tech": [
            {
                "name": "Retrieval-Augmented Generation (RAG) & AI Agents",
                "tag": "High Demand 2026",
                "reason": "Combines vector search with LLMs for grounded enterprise assistants — pairs directly with your TF-IDF & Python foundation.",
            },
            {
                "name": "MLOps & Model Observability (MLflow + Docker)",
                "tag": "Production Edge",
                "reason": "Companies prioritize engineers who can ship, monitor drift, and version models — not just train Jupyter notebooks.",
            },
            {
                "name": "Vector Databases & Hybrid Semantic Search",
                "tag": "Next-Gen Retrieval",
                "reason": "Upgrades classic keyword matching into semantic embedding retrieval for recommendation engines.",
            },
        ],
        "project_ideas": [
            {
                "title": "Explainable Resume-to-JD Semantic Matcher with SHAP & FastAPI",
                "difficulty": "Intermediate",
                "duration": "2–3 Weeks",
                "impact": "Demonstrates NLP embeddings, explainable AI feature attribution, and live API serving.",
                "skills_gained": ["Deep Learning", "Docker", "REST APIs"],
            },
            {
                "title": "Real-Time Campus Placement Predictor & Drift Monitor",
                "difficulty": "Intermediate",
                "duration": "2 Weeks",
                "impact": "Shows end-to-end Scikit-learn pipelines, cross-validation metrics, and interactive Chart.js telemetry.",
                "skills_gained": ["Statistics", "TensorFlow", "Docker"],
            },
        ],
    },
    "full-stack-developer": {
        "emerging_tech": [
            {
                "name": "TypeScript End-to-End Type Safety & React Server Patterns",
                "tag": "Industry Standard",
                "reason": "Nearly 85% of modern full-stack product teams require strict TypeScript across frontend & Node APIs.",
            },
            {
                "name": "AI-Integrated Web Apps (Streaming UI + Tool Calling)",
                "tag": "High Demand 2026",
                "reason": "Full-stack engineers who can integrate AI assistants cleanly into SaaS workflows command top offers.",
            },
            {
                "name": "Containerized CI/CD & Edge Caching",
                "tag": "Scale Ready",
                "reason": "Shipping zero-downtime builds with GitHub Actions + Docker sets student portfolios apart.",
            },
        ],
        "project_ideas": [
            {
                "title": "Collaborative Code Review & Mock Interview SaaS Platform",
                "difficulty": "Intermediate",
                "duration": "3 Weeks",
                "impact": "Proves full-stack architecture: JWT auth, WebSockets/real-time updates, SQL schema, and clean TypeScript UI.",
                "skills_gained": ["TypeScript", "REST APIs", "Docker"],
            },
            {
                "title": "Smart Campus Event & Placement Scheduler with Role Analytics",
                "difficulty": "Beginner–Intermediate",
                "duration": "2 Weeks",
                "impact": "Highlights responsive dashboard design, role-based access control, and optimized SQL queries.",
                "skills_gained": ["Express.js", "TypeScript", "HTML & CSS"],
            },
        ],
    },
    "data-scientist": {
        "emerging_tech": [
            {
                "name": "Causal Inference & Automated Experimentation (A/B Testing)",
                "tag": "Executive Skill",
                "reason": "Moves beyond correlation to prove true business ROI from product changes.",
            },
            {
                "name": "Interactive BI Storytelling + Python-in-BI Workflows",
                "tag": "High Impact",
                "reason": "Pairing statistical modeling with crisp Power BI dashboards turns analysis into hiring-ready case studies.",
            },
            {
                "name": "LLM-Assisted Automated Analytics & Text Mining",
                "tag": "2026 Trend",
                "reason": "Extracts structured sentiment and themes from unstructured feedback at scale.",
            },
        ],
        "project_ideas": [
            {
                "title": "Student Dropout & Academic Success Early-Warning Analytics Suite",
                "difficulty": "Intermediate",
                "duration": "2–3 Weeks",
                "impact": "Combines statistical hypothesis testing, feature importance, and a Power BI executive report.",
                "skills_gained": ["Statistics", "Power BI", "Pandas"],
            },
            {
                "title": "E-Commerce Churn Forecasting & Retention ROI Simulator",
                "difficulty": "Intermediate",
                "duration": "2 Weeks",
                "impact": "Showcases cohort SQL queries, ROC-AUC tuning, and business dollar-impact storytelling.",
                "skills_gained": ["Data Visualization", "Scikit-learn", "SQL"],
            },
        ],
    },
    "cloud-devops-engineer": {
        "emerging_tech": [
            {
                "name": "GitOps & Infrastructure as Code (Terraform + ArgoCD)",
                "tag": "Core 2026 Skill",
                "reason": "Declarative infrastructure eliminates manual server drift and accelerates reliable releases.",
            },
            {
                "name": "Cloud FinOps & Kubernetes Autoscaling",
                "tag": "High Demand",
                "reason": "Engineers who optimize cloud cost while guaranteeing 99.9% uptime stand out immediately.",
            },
        ],
        "project_ideas": [
            {
                "title": "Zero-Touch Terraform + Docker Multi-Service Deployment Pipeline",
                "difficulty": "Intermediate",
                "duration": "2–3 Weeks",
                "impact": "Demonstrates automated builds, security scanning, health checks, and rollback workflows.",
                "skills_gained": ["Terraform", "Kubernetes", "CI/CD"],
            },
        ],
    },
    "cybersecurity-analyst": {
        "emerging_tech": [
            {
                "name": "AI-Driven Threat Detection & Automated SOC Playbooks",
                "tag": "High Demand 2026",
                "reason": "Modern SOC teams combine SIEM rules with Python automation to triage alerts 10x faster.",
            },
            {
                "name": "Cloud Security Posture Management (CSPM) & Zero Trust",
                "tag": "Enterprise Priority",
                "reason": "Securing APIs, IAM policies, and container images is essential for modern cloud teams.",
            },
        ],
        "project_ideas": [
            {
                "title": "Python SIEM Log Anomaly Detector & Automated Alert Dashboard",
                "difficulty": "Intermediate",
                "duration": "2–3 Weeks",
                "impact": "Combines log parsing, brute-force/SQLi signature detection, and incident reporting.",
                "skills_gained": ["SIEM", "Ethical Hacking", "Cryptography"],
            },
        ],
    },
}

DEFAULT_INNOVATION = {
    "emerging_tech": [
        {
            "name": "AI-Assisted Engineering & Prompt-Driven Workflows",
            "tag": "2026 Essential",
            "reason": "Accelerates prototyping, testing, and debugging across every software & engineering domain.",
        },
        {
            "name": "Cloud-Native Deployment & Observability",
            "tag": "Production Edge",
            "reason": "Taking projects from localhost to resilient cloud deployments makes student portfolios shine.",
        },
        {
            "name": "System Design & Scalable API Architecture",
            "tag": "Interview Multiplier",
            "reason": "Deep architectural clarity unlocks higher-tier technical interviews and internships.",
        },
    ],
    "project_ideas": [
        {
            "title": "Full-Stack Capstone Portfolio with Live Telemetry & CI/CD",
            "difficulty": "Intermediate",
            "duration": "2–3 Weeks",
            "impact": "Proves clean engineering craftsmanship, automated testing, and real-world deployment.",
            "skills_gained": ["System Design", "Docker", "REST APIs"],
        },
        {
            "title": "Open-Source CLI & Analytics Utility in Your Core Stack",
            "difficulty": "Beginner–Intermediate",
            "duration": "1–2 Weeks",
            "impact": "Demonstrates clean documentation, Git discipline, and practical problem solving.",
            "skills_gained": ["Git", "SQL", "Communication"],
        },
    ],
}


def _default_skill_guide(skill: str) -> Dict[str, Any]:
    return {
        "study_time": "2 Weeks",
        "difficulty": "Intermediate",
        "steps": [
            f"Learn the core mental model and foundational syntax/concepts of {skill}.",
            f"Complete 2–3 guided hands-on exercises applying {skill} to realistic engineering scenarios.",
            f"Integrate {skill} into a mini portfolio project and document outcomes on GitHub.",
        ],
        "micro_task": f"Build a focused mini-project or GitHub gist showcasing practical mastery of {skill}.",
    }


class CareerMentorAgent:
    """Autonomous AI Monitoring & Skill Improvement Coach powered by CareerRecommender."""

    def __init__(self, recommender: CareerRecommender) -> None:
        self.recommender = recommender

    def monitor_student(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        """
        Inspect all student work telemetry and generate:
        - Live Monitoring Health Score & Per-Module Monitors
        - Counterfactual Skill Improvement Plans with exact +match_boost %
        - New Ideas (Capstone Projects, Emerging Tech Trends, Learning Tips)
        - Weak Assessment Sub-Topic Alerts
        """
        profile = payload.get("profile") or payload
        assessments = payload.get("assessments") or {}
        roadmap = payload.get("roadmap") or {}

        technical_skills: List[str] = list(profile.get("technical_skills") or [])
        areas_of_interest: List[str] = list(profile.get("areas_of_interest") or [])
        soft_skills: List[str] = list(profile.get("soft_skills") or [])
        cgpa = float(profile.get("cgpa") or 0.0)
        branch = str(profile.get("branch") or "Computer Engineering")

        # 1. Run current Scikit-learn recommendations
        rec_payload = {
            "degree": profile.get("degree", "B.E. / B.Tech"),
            "branch": branch,
            "cgpa": cgpa,
            "technical_skills": technical_skills,
            "areas_of_interest": areas_of_interest,
            "soft_skills": soft_skills,
            "preferred_subjects": profile.get("preferred_subjects") or [],
            "achievements": profile.get("achievements") or "",
            "career_goals": profile.get("career_goals") or "",
            "assessments": assessments,
        }
        rec_output = self.recommender.recommend(rec_payload)
        recommendations = rec_output.get("recommendations") or []
        top_career = recommendations[0] if recommendations else None
        second_career = recommendations[1] if len(recommendations) > 1 else None

        # 2. Evaluate all 4 monitored work streams
        # Stream A: Career Profile Health
        profile_completeness = 0
        if cgpa > 0:
            profile_completeness += 25
        if len(technical_skills) >= 5:
            profile_completeness += 30
        elif len(technical_skills) >= 2:
            profile_completeness += 18
        if len(areas_of_interest) >= 2:
            profile_completeness += 20
        elif len(areas_of_interest) >= 1:
            profile_completeness += 10
        if len(soft_skills) >= 2:
            profile_completeness += 10
        if str(profile.get("career_goals") or "").strip():
            profile_completeness += 15

        profile_status = (
            "strong"
            if profile_completeness >= 80
            else "attention"
            if profile_completeness >= 55
            else "action_needed"
        )
        profile_insight = (
            f"Strong foundation ({len(technical_skills)} technical skills, {cgpa:.2f} CGPA)."
            if profile_status == "strong"
            else f"Add more verified technical skills, achievements, or career goals to sharpen ML accuracy ({profile_completeness}% complete)."
        )

        # Stream B: Assessments & Weak Sub-Topics Detection
        apt_score = assessments.get("aptitude_score")
        skl_score = assessments.get("skill_score")
        int_score = assessments.get("interest_score")
        completed_cats = sum(x is not None for x in [apt_score, skl_score, int_score])
        section_scores_map = assessments.get("section_scores") or {}

        weak_topics: List[Dict[str, Any]] = []
        for cat_name, topics in section_scores_map.items():
            if cat_name == "interest" or not isinstance(topics, dict):
                continue
            for topic, pct in topics.items():
                try:
                    val = float(pct)
                except (TypeError, ValueError):
                    continue
                if val < 75:
                    weak_topics.append(
                        {"category": cat_name, "topic": topic, "score": round(val, 1)}
                    )
        weak_topics.sort(key=lambda x: x["score"])

        avg_assess = (
            sum(float(x) for x in [apt_score, skl_score, int_score] if x is not None)
            / completed_cats
            if completed_cats
            else 0.0
        )
        assess_status = (
            "strong"
            if completed_cats == 3 and avg_assess >= 78 and len(weak_topics) <= 1
            else "attention"
            if completed_cats >= 1
            else "action_needed"
        )
        if completed_cats < 3:
            missing_cats = [
                label
                for label, val in [
                    ("Aptitude", apt_score),
                    ("Skill", skl_score),
                    ("Interest", int_score),
                ]
                if val is None
            ]
            assess_insight = f"{completed_cats}/3 assessments done. Complete {', '.join(missing_cats)} quiz to unlock full AI precision."
        elif weak_topics:
            focus_str = ", ".join(f"{w['topic']} ({w['score']:.0f}%)" for w in weak_topics[:2])
            assess_insight = f"All 3 assessments done (avg {avg_assess:.0f}%). Agent spotted weak areas in {focus_str} — practice targeted drills."
        else:
            assess_insight = f"All 3 assessments completed with an impressive {avg_assess:.0f}% average across sections."

        # Stream C: Skill Coverage for Top Career
        readiness_pct = float(top_career["readiness_percent"]) if top_career else 0.0
        missing_skills = list(top_career["missing_skills"]) if top_career else []
        skill_status = (
            "strong"
            if readiness_pct >= 75
            else "attention"
            if readiness_pct >= 45
            else "action_needed"
        )
        skill_insight = (
            f"{readiness_pct:.0f}% technical readiness for {top_career['title']}. {len(missing_skills)} high-impact skill gap(s) remain."
            if top_career
            else "Update your skills to unlock target readiness tracking."
        )

        # Stream D: Career Roadmap Velocity
        completed_milestones = int(roadmap.get("completed_count") or 0)
        total_milestones = int(roadmap.get("total_count") or 5)
        roadmap_pct = round((completed_milestones / max(1, total_milestones)) * 100)
        next_milestone_title = str(roadmap.get("next_milestone_title") or "")
        roadmap_status = (
            "strong"
            if roadmap_pct >= 60
            else "attention"
            if roadmap_pct >= 20
            else "action_needed"
        )
        roadmap_insight = (
            f"{completed_milestones}/{total_milestones} milestones finished ({roadmap_pct}%)."
            + (f" Next up: {next_milestone_title}." if next_milestone_title else " All milestones achieved!")
        )

        module_monitors = [
            {
                "id": "profile",
                "title": "Career Profile Monitor",
                "metric": f"{profile_completeness}% Complete",
                "status": profile_status,
                "insight": profile_insight,
                "action_label": "Refine Profile",
                "action_path": "/profile",
            },
            {
                "id": "assessments",
                "title": "Assessment Diagnostics",
                "metric": f"{completed_cats}/3 Done · {avg_assess:.0f}% Avg",
                "status": assess_status,
                "insight": assess_insight,
                "action_label": "Improve Scores",
                "action_path": "/assessments",
            },
            {
                "id": "skills",
                "title": "Target Skill Readiness",
                "metric": f"{readiness_pct:.0f}% Ready",
                "status": skill_status,
                "insight": skill_insight,
                "action_label": "Close Skill Gaps",
                "action_path": f"/skill-gap?career={top_career['slug']}" if top_career else "/skill-gap",
            },
            {
                "id": "roadmap",
                "title": "Roadmap Execution",
                "metric": f"{completed_milestones}/{total_milestones} Steps",
                "status": roadmap_status,
                "insight": roadmap_insight,
                "action_label": "Continue Roadmap",
                "action_path": f"/roadmap?career={top_career['slug']}" if top_career else "/roadmap",
            },
        ]

        # Overall AI Momentum Score (0 - 100)
        momentum_score = round(
            0.25 * profile_completeness
            + 0.25 * (avg_assess * (completed_cats / 3.0))
            + 0.30 * readiness_pct
            + 0.20 * roadmap_pct
        )
        momentum_score = max(12, min(99, momentum_score))

        if momentum_score >= 80:
            momentum_label = "Placement Ready Momentum"
        elif momentum_score >= 60:
            momentum_label = "Strong Upward Trajectory"
        elif momentum_score >= 40:
            momentum_label = "Building Core Momentum"
        else:
            momentum_label = "Kickstart Phase"

        # 3. Counterfactual Skill Improvement Plans (Simulate adding each missing skill via ML!)
        skill_improvement_plan: List[Dict[str, Any]] = []
        base_score = float(top_career["match_score"]) if top_career else 0.0
        target_slug = top_career["slug"] if top_career else ""

        for idx, missing_skill in enumerate(missing_skills[:4]):
            simulated_payload = {
                **rec_payload,
                "technical_skills": technical_skills + [missing_skill],
            }
            sim_recs = self.recommender.recommend(simulated_payload)["recommendations"]
            sim_match = next(
                (r["match_score"] for r in sim_recs if r["slug"] == target_slug),
                base_score,
            )
            boost = round(max(1.2, float(sim_match) - base_score), 1)
            guide = SKILL_LEARNING_GUIDES.get(
                normalize_token(missing_skill), _default_skill_guide(missing_skill)
            )
            matching_courses = self.recommender.get_courses_catalog([missing_skill])
            best_course = matching_courses[0] if matching_courses else None

            skill_improvement_plan.append(
                {
                    "rank": idx + 1,
                    "skill": missing_skill,
                    "priority": "Critical" if idx < 2 else "Recommended",
                    "projected_match_boost": boost,
                    "projected_new_score": round(min(98.5, base_score + boost), 1),
                    "study_time": guide["study_time"],
                    "difficulty": guide["difficulty"],
                    "steps": guide["steps"],
                    "micro_task": guide["micro_task"],
                    "recommended_resource": best_course,
                }
            )

        # 4. Suggest New Things: Emerging Tech + Fresh Capstone Projects + Growth Nudges
        innov = INNOVATION_CATALOG.get(target_slug, DEFAULT_INNOVATION)
        weekly_habits = [
            f"Dedicate 45 mins/day this week to {missing_skills[0]} — projected +{skill_improvement_plan[0]['projected_match_boost']}% match boost."
            if skill_improvement_plan
            else f"Polish your capstone project README and architecture diagram for {top_career['title'] if top_career else 'interviews'}.",
            f"Retake the {weak_topics[0]['category'].title()} quiz after reviewing {weak_topics[0]['topic']} (currently {weak_topics[0]['score']:.0f}%)."
            if weak_topics
            else "Complete 5 timed DSA/SQL practice problems to keep technical sharpness above 85%.",
            f"Advance your career roadmap: check off '{next_milestone_title}' to push completion past {min(100, roadmap_pct + 20)}%."
            if next_milestone_title
            else "Explore your #2 career match roadmap to build cross-functional versatility.",
        ]

        return {
            "agent_name": "CareerAI Autonomous Mentor Agent",
            "monitoring_active": True,
            "monitored_modules_count": 4,
            "momentum_score": momentum_score,
            "momentum_label": momentum_label,
            "top_career": {
                "slug": top_career["slug"],
                "title": top_career["title"],
                "match_score": top_career["match_score"],
                "readiness_percent": top_career["readiness_percent"],
                "avg_salary_inr": top_career["avg_salary_inr"],
            }
            if top_career
            else None,
            "secondary_career": {
                "slug": second_career["slug"],
                "title": second_career["title"],
                "match_score": second_career["match_score"],
            }
            if second_career
            else None,
            "module_monitors": module_monitors,
            "weak_topics": weak_topics,
            "skill_improvement_plan": skill_improvement_plan,
            "new_suggestions": {
                "emerging_tech": innov["emerging_tech"],
                "project_ideas": innov["project_ideas"],
                "weekly_focus": weekly_habits,
            },
        }

    def chat(self, message: str, payload: Dict[str, Any]) -> Dict[str, Any]:
        """
        Provide context-aware AI Career Mentor responses grounded in the student's live telemetry.
        """
        monitor = self.monitor_student(payload)
        q = str(message or "").strip().lower()
        profile = payload.get("profile") or payload
        skills = list(profile.get("technical_skills") or [])
        cgpa = float(profile.get("cgpa") or 0.0)
        top = monitor.get("top_career")
        plan = monitor.get("skill_improvement_plan") or []
        weak = monitor.get("weak_topics") or []
        projects = monitor["new_suggestions"]["project_ideas"]
        trends = monitor["new_suggestions"]["emerging_tech"]

        top_title = top["title"] if top else "your target career"
        top_score = top["match_score"] if top else 0

        if any(k in q for k in ["project", "idea", "build", "portfolio", "capstone", "new thing"]):
            proj = projects[0]
            reply = (
                f"Based on your current stack ({', '.join(skills[:4]) or 'your skills'}) and #1 AI match "
                f"({top_title} at {top_score}%), I recommend building **{proj['title']}** ({proj['duration']}). "
                f"{proj['impact']} This directly helps you gain {', '.join(proj['skills_gained'])} while creating a standout viva/interview portfolio piece."
            )
            highlights = [f"{p['title']} — Gains: {', '.join(p['skills_gained'])}" for p in projects]
            actions = [
                {"label": "View Related Courses", "path": "/courses"},
                {"label": "Track in Roadmap", "path": f"/roadmap?career={top['slug']}" if top else "/roadmap"},
            ]
        elif any(k in q for k in ["plan", "7-day", "7 day", "learn", "study", "how to learn", "gain"]):
            if plan:
                first = plan[0]
                reply = (
                    f"Your highest-ROI skill to learn right now is **{first['skill']}** — adding it lifts your "
                    f"{top_title} match from {top_score}% to ~{first['projected_new_score']}% (+{first['projected_match_boost']}%). "
                    f"Here is your focused 7-day learning sprint ({first['study_time']} full mastery):\n"
                    f"• Days 1–2: {first['steps'][0]}\n"
                    f"• Days 3–5: {first['steps'][1]}\n"
                    f"• Days 6–7: {first['micro_task']}"
                )
                highlights = [
                    f"Target Skill: {first['skill']} (+{first['projected_match_boost']}% match boost)",
                    f"Micro-Task: {first['micro_task']}",
                ]
                actions = [
                    {"label": "Open Skill Gap Analysis", "path": f"/skill-gap?career={top['slug']}" if top else "/skill-gap"},
                    {"label": "Browse Courses", "path": "/courses"},
                ]
            else:
                reply = f"You already cover all core required skills for {top_title}! Focus on emerging technologies like {trends[0]['name']} and complete your remaining roadmap milestones."
                highlights = [t["name"] for t in trends[:2]]
                actions = [{"label": "Open Career Roadmap", "path": "/roadmap"}]
        elif any(k in q for k in ["weak", "assessment", "quiz", "score", "test", "aptitude"]):
            if weak:
                weak_list = ", ".join(f"{w['topic']} ({w['score']:.0f}%)" for w in weak[:3])
                reply = (
                    f"I audited your assessment history across Aptitude, Skill, and Interest modules. "
                    f"Your biggest score improvement opportunities are in **{weak_list}**. "
                    f"Spending 2 focused practice sessions on {weak[0]['topic']} and retaking the {weak[0]['category'].title()} quiz will directly raise your Aptitude Fit component (20% ML weight)."
                )
                highlights = [f"{w['category'].title()} · {w['topic']}: {w['score']:.0f}%" for w in weak[:3]]
            else:
                reply = (
                    f"Your assessment performance looks strong! Make sure all 3 modules (Aptitude, Technical Skill, and RIASEC Interest) "
                    f"are completed so the Scikit-learn engine has full 360-degree signal."
                )
                highlights = [m["insight"] for m in monitor["module_monitors"] if m["id"] == "assessments"]
            actions = [{"label": "Go to Assessments", "path": "/assessments"}]
        elif any(k in q for k in ["trend", "emerging", "new", "future", "2026", "suggest"]):
            reply = (
                f"To stand out beyond standard college syllabi for **{top_title}**, explore these emerging areas:\n"
                + "\n".join(f"• {t['name']} ({t['tag']}): {t['reason']}" for t in trends[:3])
            )
            highlights = [f"{t['name']} ({t['tag']})" for t in trends]
            actions = [
                {"label": "Explore Course Catalog", "path": "/courses"},
                {"label": "Update Career Profile", "path": "/profile"},
            ]
        elif any(k in q for k in ["match", "improve", "boost", "increase", "progress", "monitor", "status"]):
            top_skill_text = (
                f"Closing **{plan[0]['skill']}** (+{plan[0]['projected_match_boost']}%) and **{plan[1]['skill']}** (+{plan[1]['projected_match_boost']}%)"
                if len(plan) >= 2
                else (f"Closing **{plan[0]['skill']}** (+{plan[0]['projected_match_boost']}%)" if plan else "Completing advanced portfolio projects")
            )
            reply = (
                f"Your overall **AI Career Momentum Score is {monitor['momentum_score']}/100** ({monitor['momentum_label']}). "
                f"With your {cgpa:.2f} CGPA and {len(skills)} skills, your #1 match is **{top_title}** ({top_score}%). "
                f"Fastest ways to level up right now: {top_skill_text}, and keeping your 5-step Career Roadmap moving."
            )
            highlights = monitor["new_suggestions"]["weekly_focus"]
            actions = [
                {"label": "Close Skill Gaps", "path": f"/skill-gap?career={top['slug']}" if top else "/skill-gap"},
                {"label": "Open Roadmap", "path": f"/roadmap?career={top['slug']}" if top else "/roadmap"},
            ]
        else:
            next_skill = plan[0]["skill"] if plan else trends[0]["name"]
            reply = (
                f"I'm continuously monitoring your Career Profile ({len(skills)} skills, {cgpa:.2f} CGPA), Assessments, "
                f"Skill Gaps, and Roadmap progress. Right now your top path is **{top_title}** ({top_score}% match) "
                f"and your Momentum Score is **{monitor['momentum_score']}/100**. "
                f"My #1 recommendation for your next learning session is **{next_skill}**, plus building **{projects[0]['title']}** to showcase real-world mastery."
            )
            highlights = monitor["new_suggestions"]["weekly_focus"]
            actions = [
                {"label": "Skill Gap Analysis", "path": f"/skill-gap?career={top['slug']}" if top else "/skill-gap"},
                {"label": "Browse Courses", "path": "/courses"},
            ]

        return {
            "reply": reply,
            "highlights": highlights,
            "suggested_actions": actions,
            "follow_up_prompts": [
                "How do I boost my top career match %?",
                "Build a 7-day learning plan for my #1 missing skill",
                "Suggest a fresh capstone project idea for me",
                "Analyze my weak assessment areas",
                "What emerging tech trends should I learn next?",
            ],
        }
