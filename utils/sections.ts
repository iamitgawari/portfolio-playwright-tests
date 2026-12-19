/** Single source of truth for what the portfolio is expected to contain. */
export const SECTIONS = [
  { id: 'skills', navLabel: 'Skills', heading: 'Technical toolkit' },
  { id: 'experience', navLabel: 'Experience', heading: 'Where I’ve shipped quality' },
  { id: 'education', navLabel: 'Education', heading: 'Education, certifications & languages' },
  { id: 'contact', navLabel: 'Contact', heading: 'Need someone to own quality' },
] as const;

export const RESUME_PATH = 'resume/Amit_Gawari_SDET_Resume.pdf';

export const PROFILE = {
  name: 'Amit Gawari',
  role: 'Senior Software Engineer in Test (SDET) & Team Lead',
  linkedin: 'https://linkedin.com/in/amitgawari',
  github: 'https://github.com/iamitgawari',
} as const;
