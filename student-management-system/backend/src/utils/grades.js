/**
 * Grading helpers shared by the Student model and statistics.
 * All marks are out of 100 per subject.
 */
const PASS_MARK = 40;

const GRADE_SCALE = [
  { min: 90, grade: 'A+' },
  { min: 80, grade: 'A' },
  { min: 70, grade: 'B+' },
  { min: 60, grade: 'B' },
  { min: 50, grade: 'C' },
  { min: 40, grade: 'D' },
  { min: 0, grade: 'F' },
];

function gradeFor(percentage) {
  if (percentage === null || percentage === undefined) return 'N/A';
  return GRADE_SCALE.find((g) => percentage >= g.min).grade;
}

module.exports = { PASS_MARK, GRADE_SCALE, gradeFor };
