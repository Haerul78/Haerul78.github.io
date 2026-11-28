/** Pengalaman, pendidikan, sertifikat, dan perjalanan belajar. Edit lewat /admin. */
import experienceData from '#lib/content/experience.json';
import educationData from '#lib/content/education.json';
import certificationsData from '#lib/content/certifications.json';
import journeyData from '#lib/content/journey.json';
import type { Certification, Education, Experience, JourneyStep, ListContent } from '#lib/types.ts';

export const experiences = (experienceData as ListContent<Experience>).items;
export const education = (educationData as ListContent<Education>).items;
export const certifications = (certificationsData as ListContent<Certification>).items;
export const journey = (journeyData as ListContent<JourneyStep>).items;
