import { Injectable } from '@angular/core';

export interface ResumeChunk {
    id: string;
    content: string;
    metadata: {
        section: string;
        category?: string;
        type: string;
        relevance_score?: number;
        keywords?: string[];
    };
}

@Injectable({
    providedIn: 'root'
})
export class DataPreparationService {

    /**
     * Prepare resume data into optimized searchable chunks
     */
    prepareResumeChunks(resumeData: any): ResumeChunk[] {
        const chunks: ResumeChunk[] = [];

        // Profile chunk - most important for contact info
        if (resumeData.profile) {
            const profileParts = [
                `Name: ${resumeData.profile.name}`,
                `Contact: ${resumeData.profile.email}, ${resumeData.profile.phone}`,
                `Location: ${resumeData.profile.address}`,
                resumeData.profile.linkedin ? `LinkedIn: ${resumeData.profile.linkedin}` : '',
                resumeData.profile.github ? `GitHub: ${resumeData.profile.github}` : ''
            ].filter(Boolean);

            chunks.push({
                id: 'profile',
                content: profileParts.join('. '),
                metadata: { section: 'profile', type: 'contact_info' }
            });
        }

        // Summary chunks - break into smaller, focused pieces
        if (resumeData.summary) {
            if (resumeData.summary.technical_skills_experience) {
                chunks.push({
                    id: 'summary_technical',
                    content: `Technical Experience: ${resumeData.summary.technical_skills_experience.join(' ')}`,
                    metadata: { section: 'summary', category: 'technical', type: 'overview' }
                });
            }

            if (resumeData.summary.career_goals) {
                chunks.push({
                    id: 'summary_goals',
                    content: `Career Goals: ${resumeData.summary.career_goals.join(' ')}`,
                    metadata: { section: 'summary', category: 'goals', type: 'overview' }
                });
            }

            if (resumeData.summary.key_strengths) {
                chunks.push({
                    id: 'summary_strengths',
                    content: `Key Strengths: ${resumeData.summary.key_strengths.join(' ')}`,
                    metadata: { section: 'summary', category: 'strengths', type: 'overview' }
                });
            }

            if (Array.isArray(resumeData.summary.hobbies) && resumeData.summary.hobbies.length > 0) {
                chunks.push({
                    id: 'summary_interests',
                    content: `Interests: ${resumeData.summary.hobbies.join(', ')}`,
                    metadata: { section: 'summary', category: 'interests', type: 'overview' }
                });
            }
        }

        // Technical skills - organized by category (supports both current and legacy schemas)
        if (resumeData.technical_summary) {
            const techSummary = resumeData.technical_summary;
            const skillCategories: Array<{ key: string; id: string; label: string; category: string }> = [
                { key: 'data_management', id: 'skills_data_management', label: 'Data Management & Spreadsheets', category: 'data' },
                { key: 'frontend_development', id: 'skills_frontend', label: 'Web & Frontend Development', category: 'frontend' },
                { key: 'backend_development', id: 'skills_backend', label: 'Backend, Cloud & Automation', category: 'backend' },
                { key: 'ai_ml_leadership', id: 'skills_ai', label: 'Applied AI & Dev Tools', category: 'ai' },
                { key: 'automation_tools', id: 'skills_automation', label: 'Automation Tools', category: 'automation' },
                { key: 'development_tools', id: 'skills_tools', label: 'Development Tools', category: 'tools' },
                { key: 'web_languages', id: 'skills_web', label: 'Web Technologies', category: 'web' },
                { key: 'software', id: 'skills_software', label: 'Software Tools', category: 'software' }
            ];

            for (const item of skillCategories) {
                if (Array.isArray(techSummary[item.key]) && techSummary[item.key].length > 0) {
                    chunks.push({
                        id: item.id,
                        content: `${item.label}: ${techSummary[item.key].join(', ')}`,
                        metadata: { section: 'technical_skills', category: item.category, type: 'skills' }
                    });
                }
            }

            // Legacy proficiency levels if present
            if (techSummary.proficiency_levels) {
                Object.entries(techSummary.proficiency_levels).forEach(([level, skills]) => {
                    chunks.push({
                        id: `skills_${level}`,
                        content: `${level.charAt(0).toUpperCase() + level.slice(1)} Skills: ${(skills as string[]).join(', ')}`,
                        metadata: { section: 'technical_skills', category: level, type: 'proficiency' }
                    });
                });
            }
        }

        // Experience - create focused chunks for each job
        if (resumeData.professional_experience) {
            resumeData.professional_experience.forEach((job: any, index: number) => {
                const jobParts = [
                    `Company: ${job.company}`,
                    `Role: ${job.role || job.title}`,
                    job.date ? `Duration: ${job.date}` : '',
                    job.tech?.length ? `Technologies: ${job.tech.join(', ')}` : '',
                    job.tasks?.length ? `Tasks: ${job.tasks.join('. ')}` : ''
                ].filter(Boolean);

                chunks.push({
                    id: `experience_${index}`,
                    content: jobParts.join('. '),
                    metadata: { section: 'experience', category: 'professional', type: 'job_history' }
                });

                // Project details if available
                if (job.projects) {
                    job.projects.forEach((project: any, projIndex: number) => {
                        const projectParts = [
                            `Project: ${project.name}`,
                            project.description ? `Description: ${project.description}` : '',
                            project.impact ? `Impact: ${project.impact}` : '',
                            project.technologies?.length ? `Technologies: ${project.technologies.join(', ')}` : ''
                        ].filter(Boolean);

                        chunks.push({
                            id: `project_${index}_${projIndex}`,
                            content: projectParts.join('. '),
                            metadata: { section: 'experience', category: 'projects', type: 'project_details' }
                        });
                    });
                }
            });
        }

        if (resumeData.earlier_experience) {
            resumeData.earlier_experience.forEach((job: any, index: number) => {
                chunks.push({
                    id: `earlier_experience_${index}`,
                    content: `Earlier Experience - Company: ${job.company}. Role: ${job.role}. ${job.description}`,
                    metadata: { section: 'experience', category: 'earlier', type: 'job_history' }
                });
            });
        }

        if (resumeData.selected_projects) {
            resumeData.selected_projects.forEach((project: any, index: number) => {
                const selectedParts = [
                    `Selected project: ${project.name}`,
                    project.type ? `Type: ${project.type}` : '',
                    project.description ? `Description: ${project.description}` : '',
                    project.url ? `URL: ${project.url}` : '',
                    project.repo ? `Repository: ${project.repo}` : '',
                    project.tech?.length ? `Technologies: ${project.tech.join(', ')}` : ''
                ].filter(Boolean);

                chunks.push({
                    id: `selected_project_${index}`,
                    content: selectedParts.join('. '),
                    metadata: { section: 'projects', category: 'selected', type: 'project_details' }
                });
            });
        }

        // Education (date is optional to avoid age inference)
        if (resumeData.education) {
            resumeData.education.forEach((edu: any, index: number) => {
                const eduParts = [
                    `Education: ${edu.degree} from ${edu.school}`,
                    edu.gpa || '',
                    edu.notes || ''
                ].filter(Boolean);

                chunks.push({
                    id: `education_${index}`,
                    content: eduParts.join('. '),
                    metadata: { section: 'education', type: 'academic' }
                });
            });
        }

        // Additional training & certifications
        if (Array.isArray(resumeData.additional_training_education) && resumeData.additional_training_education.length > 0) {
            chunks.push({
                id: 'additional_training',
                content: `Certifications and Additional Training: ${resumeData.additional_training_education.join(', ')}`,
                metadata: { section: 'education', category: 'training', type: 'certifications' }
            });
        }

        // Key achievements (supports both categorized objects and flat string arrays)
        if (Array.isArray(resumeData.key_achievements) && resumeData.key_achievements.length > 0) {
            if (typeof resumeData.key_achievements[0] === 'string') {
                chunks.push({
                    id: 'achievements',
                    content: `Key Achievements: ${resumeData.key_achievements.join('. ')}`,
                    metadata: { section: 'achievements', type: 'accomplishments' }
                });
            } else {
                resumeData.key_achievements.forEach((group: any, index: number) => {
                    if (group?.category && Array.isArray(group.achievements)) {
                        chunks.push({
                            id: `achievements_${index}`,
                            content: `Key Achievements (${group.category}): ${group.achievements.join('. ')}`,
                            metadata: { section: 'achievements', category: group.category, type: 'accomplishments' }
                        });
                    }
                });
            }
        }

        // AI projects
        if (resumeData.ai_projects_and_games) {
            chunks.push({
                id: 'ai_projects',
                content: `AI Projects: ${resumeData.ai_projects_and_games.join('. ')}`,
                metadata: { section: 'projects', category: 'ai', type: 'ai_work' }
            });
        }

        // Firebase experience
        if (resumeData.firebase_projects_and_experience) {
            chunks.push({
                id: 'firebase_experience',
                content: `Firebase Experience: ${resumeData.firebase_projects_and_experience.join('. ')}`,
                metadata: { section: 'experience', category: 'firebase', type: 'cloud_work' }
            });
        }

        // Leadership experience
        if (resumeData.leadership_experience) {
            chunks.push({
                id: 'leadership',
                content: `Leadership Experience: ${resumeData.leadership_experience.join('. ')}`,
                metadata: { section: 'experience', category: 'leadership', type: 'management' }
            });
        }

        // Problem solving examples
        if (resumeData.problem_solving_examples) {
            chunks.push({
                id: 'problem_solving',
                content: `Problem Solving Examples: ${resumeData.problem_solving_examples.join('. ')}`,
                metadata: { section: 'experience', category: 'problem_solving', type: 'examples' }
            });
        }

        // Industry experience
        if (resumeData.industry_experience) {
            resumeData.industry_experience.forEach((industry: any, index: number) => {
                chunks.push({
                    id: `industry_${index}`,
                    content: `Industry: ${industry.industry} (${industry.years}). Experience: ${industry.experience?.join('. ')}. Compliance: ${industry.compliance?.join(', ')}`,
                    metadata: { section: 'experience', category: 'industry', type: 'industry_experience' }
                });
            });
        }

        // Soft skills
        if (resumeData.soft_skills) {
            resumeData.soft_skills.forEach((skillGroup: any, index: number) => {
                chunks.push({
                    id: `soft_skills_${index}`,
                    content: `${skillGroup.category} Skills: ${skillGroup.skills.join(', ')}`,
                    metadata: { section: 'skills', category: 'soft', type: 'soft_skills' }
                });
            });
        }

        // Management experience
        if (resumeData.management_experience) {
            Object.entries(resumeData.management_experience).forEach(([key, value]) => {
                if (key !== 'team_size' && Array.isArray(value)) {
                    chunks.push({
                        id: `management_${key}`,
                        content: `${key.replace('_', ' ').toUpperCase()}: ${(value as string[]).join('. ')}`,
                        metadata: { section: 'experience', category: 'management', type: 'management_skills' }
                    });
                }
            });
        }

        // Career goals
        if (resumeData.career_goals) {
            Object.entries(resumeData.career_goals).forEach(([key, value]) => {
                if (Array.isArray(value)) {
                    chunks.push({
                        id: `career_goals_${key}`,
                        content: `${key.replace('_', ' ').toUpperCase()}: ${(value as string[]).join('. ')}`,
                        metadata: { section: 'goals', category: 'career', type: 'career_planning' }
                    });
                }
            });
        }

        if (resumeData.availability) {
            chunks.push({
                id: 'work_availability_summary',
                content: `Currently seeking: ${(resumeData.availability.items || []).join('. ')}`,
                metadata: { section: 'employment', category: 'availability', type: 'work_preferences' }
            });
        }

        // Salary and availability info
        if (resumeData.salary_expectations) {
            chunks.push({
                id: 'salary_expectations',
                content: `Salary Expectations: ${resumeData.salary_expectations.answers?.join(' ') || 'Negotiable'}`,
                metadata: { section: 'employment', category: 'compensation', type: 'salary_info' }
            });
        }

        if (resumeData.availability_and_start_date) {
            chunks.push({
                id: 'availability',
                content: `Availability: ${resumeData.availability_and_start_date.answers?.join(' ') || '2 weeks notice'}`,
                metadata: { section: 'employment', category: 'availability', type: 'start_date' }
            });
        }

        if (resumeData.work_authorization) {
            chunks.push({
                id: 'work_authorization',
                content: `Work Authorization: ${resumeData.work_authorization.answers?.join(' ') || 'US Citizen'}`,
                metadata: { section: 'employment', category: 'authorization', type: 'work_status' }
            });
        }

        if (resumeData.remote_work_preferences) {
            chunks.push({
                id: 'remote_work',
                content: `Remote Work: ${resumeData.remote_work_preferences.answers?.join(' ') || 'Open to remote work'}`,
                metadata: { section: 'employment', category: 'remote', type: 'work_preferences' }
            });
        }

        if (resumeData.security_clearance) {
            chunks.push({
                id: 'security_clearance',
                content: `Security Clearance: ${resumeData.security_clearance.answers?.join(' ') || 'Public Trust'}`,
                metadata: { section: 'employment', category: 'clearance', type: 'security_status' }
            });
        }

        // Languages
        if (resumeData.languages) {
            resumeData.languages.forEach((lang: any, index: number) => {
                chunks.push({
                    id: `language_${index}`,
                    content: `Language: ${lang.language} (${lang.proficiency}). ${lang.notes || ''}`,
                    metadata: { section: 'skills', category: 'languages', type: 'language_skills' }
                });
            });
        }

        // Portfolio
        if (resumeData.portfolio) {
            chunks.push({
                id: 'portfolio',
                content: `Portfolio: GitHub: ${resumeData.portfolio.github}. LinkedIn: ${resumeData.portfolio.linkedin}. Projects: ${resumeData.portfolio.projects?.map((p: any) => `${p.name} - ${p.description}`).join('; ') || 'N/A'}`,
                metadata: { section: 'portfolio', type: 'work_samples' }
            });
        }

        // FAQ Responses - High priority for answering common questions
        if (resumeData.faq_responses) {
            Object.entries(resumeData.faq_responses).forEach(([key, faq]: [string, any]) => {
                chunks.push({
                    id: `faq_${key}`,
                    content: `FAQ Response: Keywords: ${faq.keywords?.join(', ') || 'N/A'}. Response: ${faq.response || 'N/A'}`,
                    metadata: { 
                        section: 'faq', 
                        category: key, 
                        type: 'faq_response',
                        keywords: faq.keywords || []
                    }
                });
            });
        }

        // Professional Philosophy - Core values and approach
        if (resumeData.professional_philosophy) {
            const philosophy = resumeData.professional_philosophy;
            
            if (philosophy.core_values) {
                chunks.push({
                    id: 'philosophy_core_values',
                    content: `Professional Philosophy - Core Values: ${philosophy.core_values.join('. ')}`,
                    metadata: { section: 'philosophy', category: 'values', type: 'professional_philosophy' }
                });
            }

            if (philosophy.ai_adoption) {
                chunks.push({
                    id: 'philosophy_ai_adoption',
                    content: `Professional Philosophy - AI Adoption: ${philosophy.ai_adoption.join('. ')}`,
                    metadata: { section: 'philosophy', category: 'ai', type: 'professional_philosophy' }
                });
            }
        }

        return chunks;
    }

    /**
     * Get chunk statistics for debugging
     */
    getChunkStatistics(chunks: ResumeChunk[]): any {
        const stats = {
            total: chunks.length,
            bySection: {} as { [key: string]: number },
            byType: {} as { [key: string]: number },
            byCategory: {} as { [key: string]: number }
        };

        chunks.forEach(chunk => {
            // Count by section
            stats.bySection[chunk.metadata.section] = (stats.bySection[chunk.metadata.section] || 0) + 1;

            // Count by type
            stats.byType[chunk.metadata.type] = (stats.byType[chunk.metadata.type] || 0) + 1;

            // Count by category
            if (chunk.metadata.category) {
                stats.byCategory[chunk.metadata.category] = (stats.byCategory[chunk.metadata.category] || 0) + 1;
            }
        });

        return stats;
    }
}
