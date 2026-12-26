"""
AI-Based Personalized Career Recommendation Engine
Uses Scikit-learn TfidfVectorizer + Cosine Similarity + Multi-Factor Weighted Scoring.
"""

from __future__ import annotations

import os
import re
from typing import Any, Dict, List, Tuple

import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

SKILL_ALIASES: Dict[str, str] = {
    "js": "javascript",
    "ts": "typescript",
    "ml": "machine learning",
    "dl": "deep learning",
    "ai": "machine learning",
    "sklearn": "scikit-learn",
    "scikit learn": "scikit-learn",
    "tf": "tensorflow",
    "nodejs": "node.js",
    "node": "node.js",
    "expressjs": "express.js",
    "express": "express.js",
    "reactjs": "react",
    "react.js": "react",
    "dsa": "data structures & algorithms",
    "data structures": "data structures & algorithms",
    "algorithms": "data structures & algorithms",
    "mysql": "sql",
    "postgresql": "sql",
    "postgres": "sql",
    "dbms": "sql",
    "html": "html & css",
    "css": "html & css",
    "tailwind": "html & css",
    "tailwind css": "html & css",
    "rest": "rest apis",
    "rest api": "rest apis",
    "apis": "rest apis",
    "web apis": "rest apis",
    "k8s": "kubernetes",
    "spark": "apache spark",
    "pyspark": "apache spark",
    "etl": "etl pipelines",
    "ui/ux": "ui/ux design",
    "ux": "ui/ux design",
    "ui": "ui/ux design",
    "agile": "agile & scrum",
    "scrum": "agile & scrum",
    "github": "git",
    "aws cloud": "aws",
    "ci cd": "ci/cd",
    "cicd": "ci/cd",
    "powerbi": "power bi",
}


def normalize_token(value: str) -> str:
    """Normalize a skill or interest string for reliable matching."""
    cleaned = re.sub(r"\s+", " ", str(value or "").strip().lower())
    return SKILL_ALIASES.get(cleaned, cleaned)


def split_pipe(value: Any) -> List[str]:
    """Split a pipe-delimited CSV field into a list of stripped non-empty strings."""
    if pd.isna(value):
        return []
    return [item.strip() for item in str(value).split("|") if item.strip()]


class CareerRecommender:
    """Hybrid TF-IDF cosine similarity + multi-factor weighted career recommender."""

    def __init__(self, data_dir: str | None = None) -> None:
        base_dir = data_dir or os.path.join(os.path.dirname(__file__), "data")
        self.careers_csv = os.path.join(base_dir, "careers_dataset.csv")
        self.courses_csv = os.path.join(base_dir, "courses_dataset.csv")

        self.careers_df = pd.read_csv(self.careers_csv)
        self.courses_df = pd.read_csv(self.courses_csv)

        self._prepare_feature_matrices()

    def _prepare_feature_matrices(self) -> None:
        """Fit Scikit-learn TF-IDF vectorizers over the career skills and interest corpora."""
        skill_docs: List[str] = []
        interest_docs: List[str] = []

        for _, row in self.careers_df.iterrows():
            req_skills = split_pipe(row["required_skills"])
            rel_interests = split_pipe(row["related_interests"])
            riasec = split_pipe(row["riasec_tags"])

            # Emphasize required skills by repeating normalized tokens in the skill corpus
            skill_text = " ".join(
                req_skills
                + [normalize_token(s) for s in req_skills]
                + [str(row["title"]), str(row["domain"]), str(row["description"])]
            )
            interest_text = " ".join(
                rel_interests
                + rel_interests
                + riasec
                + [str(row["domain"]), str(row["title"]), str(row["description"])]
            )
            skill_docs.append(skill_text)
            interest_docs.append(interest_text)

        self.skill_vectorizer = TfidfVectorizer(
            lowercase=True,
            ngram_range=(1, 2),
            stop_words="english",
            sublinear_tf=True,
        )
        self.career_skill_matrix = self.skill_vectorizer.fit_transform(skill_docs)

        self.interest_vectorizer = TfidfVectorizer(
            lowercase=True,
            ngram_range=(1, 2),
            stop_words="english",
            sublinear_tf=True,
        )
        self.career_interest_matrix = self.interest_vectorizer.fit_transform(interest_docs)

    def get_careers_catalog(self) -> List[Dict[str, Any]]:
        """Return all careers from the CSV dataset as structured dicts."""
        careers: List[Dict[str, Any]] = []
        for _, row in self.careers_df.iterrows():
            careers.append(
                {
                    "slug": str(row["slug"]),
                    "title": str(row["title"]),
                    "domain": str(row["domain"]),
                    "description": str(row["description"]),
                    "required_skills": split_pipe(row["required_skills"]),
                    "related_interests": split_pipe(row["related_interests"]),
                    "riasec_tags": split_pipe(row["riasec_tags"]),
                    "preferred_branches": split_pipe(row["preferred_branches"]),
                    "avg_salary_inr": str(row["avg_salary_inr"]),
                    "growth_outlook": str(row["growth_outlook"]),
                    "min_cgpa": float(row["min_cgpa"]),
                }
            )
        return careers

    def get_courses_catalog(self, target_skills: List[str] | None = None) -> List[Dict[str, Any]]:
        """Return courses from CSV, optionally filtered by target skill names."""
        normalized_targets = {normalize_token(s) for s in (target_skills or []) if str(s).strip()}
        courses: List[Dict[str, Any]] = []

        for _, row in self.courses_df.iterrows():
            skill = str(row["target_skill"])
            if normalized_targets and normalize_token(skill) not in normalized_targets:
                continue
            courses.append(
                {
                    "id": int(row["id"]),
                    "title": str(row["title"]),
                    "resource_type": str(row["resource_type"]),
                    "provider": str(row["provider"]),
                    "difficulty": str(row["difficulty"]),
                    "duration": str(row["duration"]),
                    "target_skill": skill,
                    "related_career_slug": str(row["related_career_slug"]),
                    "url": str(row["url"]),
                    "description": str(row["description"]),
                }
            )
        return courses

    def _compute_skill_overlap(
        self, student_skills: List[str], required_skills: List[str]
    ) -> Tuple[List[str], List[str], float]:
        """Compute matched skills, missing skills, and exact coverage ratio (0-100)."""
        student_norm = {normalize_token(s) for s in student_skills if str(s).strip()}
        matched: List[str] = []
        missing: List[str] = []

        for req in required_skills:
            req_norm = normalize_token(req)
            if req_norm in student_norm or any(
                (req_norm in st or st in req_norm) and len(min(req_norm, st, key=len)) >= 3
                for st in student_norm
            ):
                matched.append(req)
            else:
                missing.append(req)

        coverage = (len(matched) / len(required_skills) * 100.0) if required_skills else 0.0
        return matched, missing, coverage

    def _compute_interest_overlap(
        self,
        student_interests: List[str],
        interest_tags: List[str],
        related_interests: List[str],
        riasec_tags: List[str],
    ) -> float:
        """Compute direct interest and RIASEC alignment percentage (0-100)."""
        combined_student = [
            normalize_token(item)
            for item in (student_interests + interest_tags)
            if str(item).strip()
        ]
        if not combined_student:
            return 42.0

        targets = [normalize_token(item) for item in (related_interests + riasec_tags)]
        hits = 0.0
        for target in targets:
            if any(target in s or s in target for s in combined_student):
                hits += 1.0
            else:
                target_words = {w for w in target.split() if len(w) > 2}
                if target_words and any(
                    len(target_words.intersection(set(s.split()))) > 0 for s in combined_student
                ):
                    hits += 0.55

        max_expected = max(3.0, len(targets) * 0.65)
        return float(min(100.0, (hits / max_expected) * 100.0))

    def _compute_aptitude_fit(
        self,
        aptitude_score: float | None,
        skill_score: float | None,
        interest_score: float | None,
        strength_tags: List[str],
        aptitude_hints: List[str],
        required_skills: List[str],
    ) -> float:
        """Evaluate assessment readiness weighted by career-specific aptitude and skill strengths."""
        apt = float(aptitude_score) if aptitude_score is not None else 62.0
        skl = float(skill_score) if skill_score is not None else 60.0
        intr = float(interest_score) if interest_score is not None else 65.0

        base = 0.45 * apt + 0.40 * skl + 0.15 * intr

        normalized_strengths = [normalize_token(t) for t in strength_tags if str(t).strip()]
        bonus = 0.0
        for hint in aptitude_hints:
            h_norm = normalize_token(hint)
            if any(h_norm in s for s in normalized_strengths):
                bonus += 4.5
        for req in required_skills:
            r_norm = normalize_token(req)
            if any(r_norm == s or (len(s) >= 2 and s in r_norm) for s in normalized_strengths):
                bonus += 2.5

        return float(min(100.0, max(20.0, base + min(14.0, bonus))))

    def _compute_academic_fit(
        self,
        cgpa: float,
        min_cgpa: float,
        branch: str,
        preferred_branches: List[str],
        soft_skills: List[str],
    ) -> float:
        """Score academic CGPA readiness, branch synergy, and soft-skill breadth."""
        if cgpa <= 0:
            cgpa_score = 60.0
        elif cgpa >= min_cgpa:
            surplus = min(2.5, cgpa - min_cgpa)
            cgpa_score = 80.0 + (surplus / 2.5) * 18.0
        else:
            deficit = min(3.0, min_cgpa - cgpa)
            cgpa_score = max(40.0, 78.0 - deficit * 14.0)

        branch_norm = normalize_token(branch)
        branch_match = any(
            "any" in normalize_token(b)
            or normalize_token(b) in branch_norm
            or branch_norm in normalize_token(b)
            for b in preferred_branches
        )
        branch_bonus = 6.0 if branch_match else 0.0
        soft_bonus = min(6.0, len([s for s in soft_skills if str(s).strip()]) * 1.5)

        return float(min(100.0, cgpa_score * 0.88 + branch_bonus + soft_bonus))

    def _build_rationale(
        self,
        career_title: str,
        matched_skills: List[str],
        missing_skills: List[str],
        skill_fit: float,
        interest_fit: float,
        aptitude_fit: float,
        cgpa: float,
    ) -> str:
        """Generate an explainable one-sentence recommendation summary."""
        parts: List[str] = []
        if matched_skills:
            preview = ", ".join(matched_skills[:3])
            parts.append(f"strong alignment with your {preview} skills ({skill_fit:.0f}% skill fit)")
        else:
            parts.append(f"emerging potential in {career_title} ({skill_fit:.0f}% baseline skill fit)")

        if interest_fit >= 70:
            parts.append(f"high interest & RIASEC resonance ({interest_fit:.0f}%)")
        if aptitude_fit >= 75:
            parts.append(f"solid assessment performance ({aptitude_fit:.0f}%)")
        if cgpa >= 8.0:
            parts.append(f"strong {cgpa:.2f} CGPA")

        summary = "Recommended based on " + ", ".join(parts) + "."
        if missing_skills:
            next_focus = ", ".join(missing_skills[:2])
            summary += f" Prioritize learning {next_focus} next to maximize job readiness."
        return summary

    def recommend(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        """
        Compute ranked AI career recommendations for a student profile.
        """
        technical_skills = payload.get("technical_skills") or []
        areas_of_interest = payload.get("areas_of_interest") or []
        soft_skills = payload.get("soft_skills") or []
        preferred_subjects = payload.get("preferred_subjects") or []
        achievements = str(payload.get("achievements") or "")
        career_goals = str(payload.get("career_goals") or "")
        branch = str(payload.get("branch") or "Computer Engineering")

        try:
            cgpa = float(payload.get("cgpa") or 0.0)
        except (TypeError, ValueError):
            cgpa = 0.0

        assessments = payload.get("assessments") or {}
        aptitude_score = assessments.get("aptitude_score")
        skill_score = assessments.get("skill_score")
        interest_score = assessments.get("interest_score")
        strength_tags = assessments.get("strength_tags") or []
        interest_tags = assessments.get("interest_tags") or []

        # Build student TF-IDF feature strings
        student_skill_text = " ".join(
            [str(s) for s in technical_skills]
            + [normalize_token(s) for s in technical_skills]
            + [str(s) for s in preferred_subjects]
            + [achievements, career_goals]
        ).strip()

        student_interest_text = " ".join(
            [str(i) for i in areas_of_interest]
            + [str(i) for i in areas_of_interest]
            + [str(t) for t in interest_tags]
            + [str(t) for t in strength_tags]
            + [career_goals]
        ).strip()

        if student_skill_text:
            student_skill_vec = self.skill_vectorizer.transform([student_skill_text])
            skill_cosines = cosine_similarity(student_skill_vec, self.career_skill_matrix)[0]
        else:
            skill_cosines = np.zeros(len(self.careers_df), dtype=float)

        if student_interest_text:
            student_interest_vec = self.interest_vectorizer.transform([student_interest_text])
            interest_cosines = cosine_similarity(
                student_interest_vec, self.career_interest_matrix
            )[0]
        else:
            interest_cosines = np.zeros(len(self.careers_df), dtype=float)

        results: List[Dict[str, Any]] = []

        for idx, row in self.careers_df.iterrows():
            req_skills = split_pipe(row["required_skills"])
            rel_interests = split_pipe(row["related_interests"])
            riasec_tags = split_pipe(row["riasec_tags"])
            pref_branches = split_pipe(row["preferred_branches"])
            apt_hints = split_pipe(row["aptitude_weight_hint"])

            matched_skills, missing_skills, coverage_pct = self._compute_skill_overlap(
                technical_skills, req_skills
            )

            skill_tfidf_pct = float(min(100.0, skill_cosines[idx] * 145.0))
            skill_fit = float(min(100.0, 0.65 * coverage_pct + 0.35 * skill_tfidf_pct))

            interest_overlap_pct = self._compute_interest_overlap(
                areas_of_interest, interest_tags, rel_interests, riasec_tags
            )
            interest_tfidf_pct = float(min(100.0, interest_cosines[idx] * 140.0))
            interest_fit = float(
                min(100.0, 0.55 * interest_overlap_pct + 0.45 * interest_tfidf_pct)
            )

            aptitude_fit = self._compute_aptitude_fit(
                aptitude_score=aptitude_score,
                skill_score=skill_score,
                interest_score=interest_score,
                strength_tags=list(strength_tags) + list(interest_tags),
                aptitude_hints=apt_hints,
                required_skills=req_skills,
            )

            academic_fit = self._compute_academic_fit(
                cgpa=cgpa,
                min_cgpa=float(row["min_cgpa"]),
                branch=branch,
                preferred_branches=pref_branches,
                soft_skills=soft_skills,
            )

            weighted_score = (
                0.42 * skill_fit
                + 0.26 * interest_fit
                + 0.20 * aptitude_fit
                + 0.12 * academic_fit
            )
            match_score = round(float(min(98.5, max(18.0, weighted_score))), 1)
            combined_tfidf = round(
                float(min(100.0, (0.6 * skill_cosines[idx] + 0.4 * interest_cosines[idx]) * 135.0)),
                1,
            )

            gap_courses = self.get_courses_catalog(missing_skills)[:3]

            results.append(
                {
                    "slug": str(row["slug"]),
                    "title": str(row["title"]),
                    "domain": str(row["domain"]),
                    "description": str(row["description"]),
                    "match_score": match_score,
                    "skill_fit": round(skill_fit, 1),
                    "interest_fit": round(interest_fit, 1),
                    "aptitude_fit": round(aptitude_fit, 1),
                    "academic_fit": round(academic_fit, 1),
                    "tfidf_similarity": combined_tfidf,
                    "avg_salary_inr": str(row["avg_salary_inr"]),
                    "growth_outlook": str(row["growth_outlook"]),
                    "min_cgpa": float(row["min_cgpa"]),
                    "required_skills": req_skills,
                    "matched_skills": matched_skills,
                    "missing_skills": missing_skills,
                    "readiness_percent": round(coverage_pct, 1),
                    "riasec_tags": riasec_tags,
                    "rationale": self._build_rationale(
                        str(row["title"]),
                        matched_skills,
                        missing_skills,
                        skill_fit,
                        interest_fit,
                        aptitude_fit,
                        cgpa,
                    ),
                    "recommended_courses": gap_courses,
                }
            )

        results.sort(key=lambda item: (item["match_score"], item["skill_fit"]), reverse=True)

        return {
            "engine": "Scikit-learn TF-IDF + Cosine Similarity + Multi-Factor Weighted Scoring",
            "weights": {
                "skill_fit": 0.42,
                "interest_fit": 0.26,
                "aptitude_fit": 0.20,
                "academic_fit": 0.12,
            },
            "total_careers_evaluated": len(results),
            "recommendations": results,
        }

    def analyze_skill_gap(
        self, student_skills: List[str], career_slug: str
    ) -> Dict[str, Any] | None:
        """Analyze skill readiness and missing skills for a specific career."""
        match_rows = self.careers_df[self.careers_df["slug"] == career_slug]
        if match_rows.empty:
            return None

        row = match_rows.iloc[0]
        req_skills = split_pipe(row["required_skills"])
        matched, missing, readiness = self._compute_skill_overlap(student_skills, req_skills)
        gap_courses = self.get_courses_catalog(missing)

        if readiness >= 80:
            status = "Job Ready"
        elif readiness >= 50:
            status = "Almost Ready"
        else:
            status = "Needs Upskilling"

        return {
            "slug": str(row["slug"]),
            "title": str(row["title"]),
            "domain": str(row["domain"]),
            "avg_salary_inr": str(row["avg_salary_inr"]),
            "growth_outlook": str(row["growth_outlook"]),
            "readiness_percent": round(readiness, 1),
            "readiness_status": status,
            "required_skills": req_skills,
            "matched_skills": matched,
            "missing_skills": missing,
            "recommended_courses": gap_courses,
        }
