/**
 * Dashboard Routes - KPIs, stats, readiness data
 */

const express = require('express');
const router = express.Router();
const { queryAll, queryOne } = require('../db');
const { authenticateToken } = require('../middleware/auth');

router.use(authenticateToken);

// GET /api/dashboard/stats
router.get('/stats', (req, res) => {
  try {
    const totalPersonnel = queryOne('SELECT COUNT(*) as count FROM personnel WHERE status != "Separated"').count;
    const activePersonnel = queryOne('SELECT COUNT(*) as count FROM personnel WHERE status = "Active"').count;
    const onLeave = queryOne('SELECT COUNT(*) as count FROM personnel WHERE status = "On Leave"').count;
    const deployed = queryOne('SELECT COUNT(*) as count FROM personnel WHERE status = "Deployed"').count;
    const training = queryOne('SELECT COUNT(*) as count FROM personnel WHERE status = "Training"').count;
    const medicalLeave = queryOne('SELECT COUNT(*) as count FROM personnel WHERE status = "Medical Leave"').count;
    const avgAttritionRisk = queryOne('SELECT ROUND(AVG(attrition_risk) * 100, 1) as avg FROM personnel WHERE status = "Active"').avg;
    const highRisk = queryOne('SELECT COUNT(*) as count FROM personnel WHERE attrition_risk > 0.3 AND status = "Active"').count;
    const branchDist = queryAll('SELECT branch, COUNT(*) as count FROM personnel WHERE status != "Separated" GROUP BY branch ORDER BY count DESC');
    const rankDist = queryAll('SELECT rank, COUNT(*) as count FROM personnel WHERE status != "Separated" GROUP BY rank ORDER BY count DESC');
    const genderDist = queryAll('SELECT gender, COUNT(*) as count FROM personnel WHERE status != "Separated" GROUP BY gender');
    const serviceTypeDist = queryAll('SELECT service_type, COUNT(*) as count FROM personnel WHERE status != "Separated" GROUP BY service_type');
    const avgWellness = queryOne('SELECT ROUND(AVG(m.wellness_score), 1) as avg FROM medical_records m JOIN personnel p ON m.personnel_id = p.id WHERE p.status = "Active"').avg;
    const avgPerformance = queryOne('SELECT ROUND(AVG(pr.acr_rating), 1) as avg FROM performance_records pr JOIN personnel p ON pr.personnel_id = p.id WHERE pr.assessment_year = 2025 AND p.status = "Active"').avg;
    const totalUnits = queryOne('SELECT COUNT(*) as count FROM units').count;

    res.json({
      overview: { totalPersonnel, activePersonnel, onLeave, deployed, training, medicalLeave, totalUnits, avgAttritionRisk, highRiskCount: highRisk, avgWellness, avgPerformance },
      distributions: { branch: branchDist, rank: rankDist, gender: genderDist, serviceType: serviceTypeDist }
    });
  } catch (err) {
    console.error('Dashboard stats error:', err);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
});

// GET /api/dashboard/readiness
router.get('/readiness', (req, res) => {
  try {
    const units = queryAll('SELECT *, ROUND(CAST(current_strength AS FLOAT) / NULLIF(authorized_strength, 0) * 100, 1) as fill_rate FROM units ORDER BY unit_name');

    const readinessData = units.map(unit => {
      const personnel = queryAll('SELECT p.id, p.attrition_risk, m.wellness_score, m.fitness_status, m.medical_category FROM personnel p LEFT JOIN medical_records m ON m.personnel_id = p.id WHERE p.unit_id = ? AND p.status = "Active"', [unit.id]);
      const avgPerf = queryOne('SELECT ROUND(AVG(pr.acr_rating), 1) as avg FROM performance_records pr JOIN personnel p ON pr.personnel_id = p.id WHERE p.unit_id = ? AND pr.assessment_year = 2025', [unit.id]);
      const fitCount = personnel.filter(p => p.fitness_status === 'Fit').length;
      const availabilityIndex = personnel.length > 0 ? fitCount / Math.max(unit.authorized_strength, 1) : 0;
      const skillMatch = queryOne('SELECT ROUND(AVG(s.proficiency_level) / 5.0, 2) as avg FROM skills s JOIN personnel p ON s.personnel_id = p.id WHERE p.unit_id = ? AND p.status = "Active"', [unit.id]);
      const healthIndex = personnel.length > 0 ? personnel.reduce((sum, p) => sum + (p.wellness_score || 7) / 10, 0) / personnel.length : 0.7;
      const perfIndex = (avgPerf?.avg || 7) / 9;

      const cpi = Math.pow(Math.max(availabilityIndex, 0.01), 0.3) *
                  Math.pow(Math.max(skillMatch?.avg || 0.5, 0.01), 0.25) *
                  Math.pow(Math.max(healthIndex, 0.01), 0.25) *
                  Math.pow(Math.max(perfIndex, 0.01), 0.2);

      return {
        ...unit,
        availability_index: Math.round(availabilityIndex * 100) / 100,
        skill_match_index: skillMatch?.avg || 0.5,
        health_index: Math.round(healthIndex * 100) / 100,
        performance_index: Math.round(perfIndex * 100) / 100,
        combat_power_index: Math.round(cpi * 1000) / 10,
        avg_performance: avgPerf?.avg || 0
      };
    });

    const overallCPI = readinessData.reduce((sum, u) => sum + u.combat_power_index, 0) / readinessData.length;

    res.json({
      units: readinessData,
      force_readiness: {
        overall_cpi: Math.round(overallCPI * 10) / 10,
        total_units: units.length,
        ready_units: readinessData.filter(u => u.combat_power_index > 60).length,
        critical_units: readinessData.filter(u => u.combat_power_index < 40).length
      }
    });
  } catch (err) {
    console.error('Readiness error:', err);
    res.status(500).json({ error: 'Failed to fetch readiness data' });
  }
});

// GET /api/dashboard/attrition
router.get('/attrition', (req, res) => {
  try {
    const riskDistribution = queryAll(`
      SELECT CASE WHEN attrition_risk < 0.1 THEN 'Very Low' WHEN attrition_risk < 0.2 THEN 'Low' WHEN attrition_risk < 0.3 THEN 'Moderate' WHEN attrition_risk < 0.5 THEN 'High' ELSE 'Critical' END as risk_level, COUNT(*) as count
      FROM personnel WHERE status = 'Active' GROUP BY risk_level
    `);
    const byBranch = queryAll("SELECT branch, ROUND(AVG(attrition_risk) * 100, 1) as avg_risk, COUNT(*) as count FROM personnel WHERE status = 'Active' GROUP BY branch");
    const byServiceType = queryAll("SELECT service_type, ROUND(AVG(attrition_risk) * 100, 1) as avg_risk, COUNT(*) as count FROM personnel WHERE status = 'Active' GROUP BY service_type");
    const topRisk = queryAll("SELECT p.id, p.service_id, p.first_name, p.last_name, p.rank, p.branch, p.attrition_risk, p.years_of_service, u.unit_name FROM personnel p LEFT JOIN units u ON p.unit_id = u.id WHERE p.status = 'Active' ORDER BY p.attrition_risk DESC LIMIT 20");
    const byYearsOfService = queryAll(`
      SELECT CASE WHEN years_of_service < 2 THEN '0-2' WHEN years_of_service < 5 THEN '2-5' WHEN years_of_service < 10 THEN '5-10' WHEN years_of_service < 15 THEN '10-15' WHEN years_of_service < 20 THEN '15-20' ELSE '20+' END as years_group, ROUND(AVG(attrition_risk) * 100, 1) as avg_risk, COUNT(*) as count
      FROM personnel WHERE status = 'Active' GROUP BY years_group
    `);

    res.json({ riskDistribution, byBranch, byServiceType, topRisk, byYearsOfService });
  } catch (err) {
    console.error('Attrition analytics error:', err);
    res.status(500).json({ error: 'Failed to fetch attrition data' });
  }
});

// GET /api/dashboard/medical
router.get('/medical', (req, res) => {
  try {
    const categoryDist = queryAll('SELECT m.medical_category, COUNT(*) as count FROM medical_records m JOIN personnel p ON m.personnel_id = p.id WHERE p.status != "Separated" GROUP BY m.medical_category');
    const fitnessDist = queryAll('SELECT m.fitness_status, COUNT(*) as count FROM medical_records m JOIN personnel p ON m.personnel_id = p.id WHERE p.status != "Separated" GROUP BY m.fitness_status');
    const avgWellnessByBranch = queryAll('SELECT p.branch, ROUND(AVG(m.wellness_score), 1) as avg_wellness FROM medical_records m JOIN personnel p ON m.personnel_id = p.id WHERE p.status = "Active" GROUP BY p.branch');
    const psychDist = queryAll('SELECT m.psychological_fitness, COUNT(*) as count FROM medical_records m JOIN personnel p ON m.personnel_id = p.id WHERE p.status != "Separated" GROUP BY m.psychological_fitness');
    const upcomingMedicals = queryAll('SELECT p.id, p.service_id, p.first_name, p.last_name, p.rank, m.next_medical_due, m.medical_category FROM medical_records m JOIN personnel p ON m.personnel_id = p.id WHERE p.status = "Active" ORDER BY m.next_medical_due LIMIT 20');

    res.json({ categoryDistribution: categoryDist, fitnessDistribution: fitnessDist, wellnessByBranch: avgWellnessByBranch, psychologicalFitness: psychDist, upcomingMedicals });
  } catch (err) {
    console.error('Medical dashboard error:', err);
    res.status(500).json({ error: 'Failed to fetch medical data' });
  }
});

module.exports = router;
