import type { RouterOutputs } from '@/server/api/root';

export type Qualification = RouterOutputs['profile']['qualifications'][number];

const toItems = (labels: readonly string[]) => labels.map((label) => ({ value: label, label }));

export const DEGREE_OPTIONS = toItems([
   'SSC',
   'HSC',
   'Diploma',
   'B.Sc',
   'B.Com',
   'B.A',
   'BBA',
   'M.Sc',
   'M.Com',
   'M.A',
   'MBA',
   'PhD',
]);

export const BOARD_OPTIONS = toItems([
   'Dhaka',
   'Chattogram',
   'Rajshahi',
   'Cumilla',
   'Jashore',
   'Barishal',
   'Sylhet',
   'Dinajpur',
   'Mymensingh',
   'Madrasah',
   'Technical',
]);

export const MAJOR_OPTIONS = toItems(['Science', 'Arts', 'Commerce']);

export const GRADE_OPTIONS = toItems(['1st Division', '2nd Division', '3rd Division', 'GPA / CGPA', 'Pass']);

const thisYear = new Date().getFullYear();
export const YEAR_OPTIONS = toItems(Array.from({ length: 60 }, (_, i) => String(thisYear - i)));

export const DURATION_OPTIONS = [1, 2, 3, 4, 5, 6].map((n) => ({
   value: String(n),
   label: `${n} year${n > 1 ? 's' : ''}`,
}));
