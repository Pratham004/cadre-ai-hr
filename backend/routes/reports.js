/**
 * Reports & Analytics Routes
 */

const express = require('express');
const router = express.Router();
const { queryAll, queryOne } = require('../db');
const { authenticateToken } = require('../middleware/auth');

router.use(authenticateToken);

// GET /api/reports/workforce
router.get('/workforce', (req, res) => {
  try {
    const byRankAndBranch = queryAll("SELECT rank, branch, COUNT(*) as count FROM personnel WHERE status != 'Separated' GROUP BY rank, branch ORDER BY rank, branch");
    const ageDistribution = queryAll("SELECT CASE WHEN (julianday('now') - julianday(date_of_birth)) / 365.25 < 25 THEN '18-25' WHEN (julianday('now') - julianday(date_of_birth)) / 365.25 < 30 THEN '25-30' WHEN (julianday('now') - julianday(date_of_birth)) / 365.25 < 35 THEN '30-35' WHEN (julianday('now') - julianday(date_of_birth)) / 365.25 < 40 THEN '35-40' WHEN (julianday('now') - julianday(date_of_birth)) / 365.25 < 45 THEN '40-45' ELSE '45+' END as age_group, COUNT(*) as count FROM personnel WHERE status != 'Separated' GROUP BY age_group");
    const educationDist = queryAll("SELECT education_level, COUNT(*) as count FROM personnel WHERE status != 'Separated' AND education_level IS NOT NULL GROUP BY education_level ORDER BY count DESC");
    const strengthReport = queryAll("SELECT unit_name, unit_type, authorized_strength, current_strength, authorized_strength - current_strength as deficit, ROUND(CAST(current_strength AS FLOAT) / NULLIF(authorized_strength, 0) * 100, 1) as fill_rate FROM units ORDER BY fill_rate ASC");

    res.json({ byRankAndBranch, ageDistribution, educationDist, strengthReport });
  } catch (err) {
    console.error('Workforce report error:', err);
    res.status(500).json({ error: 'Failed to generate workforce report' });
  }
});

// GET /api/reports/training
router.get('/training', (req, res) => {
  try {
    const completionRate = queryAll("SELECT course_type, COUNT(*) as total, COUNT(CASE WHEN status = 'Completed' THEN 1 END) as completed, ROUND(COUNT(CASE WHEN status = 'Completed' THEN 1 END) * 100.0 / COUNT(*), 1) as rate FROM training_records GROUP BY course_type");
    const avgScores = queryAll("SELECT course_name, ROUND(AVG(score), 1) as avg_score, COUNT(*) as participants FROM training_records WHERE status = 'Completed' AND score IS NOT NULL GROUP BY course_name ORDER BY avg_score DESC");
    const byGrade = queryAll("SELECT grade, COUNT(*) as count FROM training_records WHERE status = 'Completed' GROUP BY grade ORDER BY grade");

    res.json({ completionRate, avgScores, byGrade });
  } catch (err) {
    console.error('Training report error:', err);
    res.status(500).json({ error: 'Failed to generate training report' });
  }
});

// GET /api/reports/performance
router.get('/performance', (req, res) => {
  try {
    const yearlyTrend = queryAll("SELECT assessment_year, ROUND(AVG(acr_rating), 2) as avg_acr, ROUND(AVG(task_completion_rate), 1) as avg_tcr, ROUND(AVG(leadership_score), 1) as avg_leadership FROM performance_records GROUP BY assessment_year ORDER BY assessment_year");
    const byBranch = queryAll("SELECT p.branch, ROUND(AVG(pr.acr_rating), 2) as avg_acr, ROUND(AVG(pr.flight_hours), 0) as avg_flight_hours, ROUND(AVG(pr.task_completion_rate), 1) as avg_tcr FROM performance_records pr JOIN personnel p ON pr.personnel_id = p.id WHERE pr.assessment_year = 2025 GROUP BY p.branch");
    const disciplineBreakdown = queryAll("SELECT discipline_record, COUNT(*) as count FROM performance_records WHERE assessment_year = 2025 GROUP BY discipline_record");
    const topPerformers = queryAll("SELECT p.id, p.service_id, p.first_name, p.last_name, p.rank, p.branch, pr.acr_rating, pr.task_completion_rate, pr.leadership_score, u.unit_name FROM performance_records pr JOIN personnel p ON pr.personnel_id = p.id LEFT JOIN units u ON p.unit_id = u.id WHERE pr.assessment_year = 2025 ORDER BY pr.acr_rating DESC, pr.task_completion_rate DESC LIMIT 15");

    res.json({ yearlyTrend, byBranch, disciplineBreakdown, topPerformers });
  } catch (err) {
    console.error('Performance report error:', err);
    res.status(500).json({ error: 'Failed to generate performance report' });
  }
});

// GET /api/reports/units
router.get('/units', (req, res) => {
  try {
    const units = queryAll('SELECT * FROM units ORDER BY unit_name');
    res.json(units);
  } catch (err) {
    console.error('Units report error:', err);
    res.status(500).json({ error: 'Failed to fetch units' });
  }
});

module.exports = router;
