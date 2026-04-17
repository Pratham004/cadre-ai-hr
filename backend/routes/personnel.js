/**
 * Personnel Management Routes - CRUD operations
 */

const express = require('express');
const router = express.Router();
const { queryAll, queryOne, execute } = require('../db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

router.use(authenticateToken);

// GET /api/personnel
router.get('/', (req, res) => {
  try {
    const { page = 1, limit = 20, search, rank, branch, unit_id, status, sort = 'last_name', order = 'ASC' } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let whereClause = '';
    let conditions = [];
    let params = [];

    if (search) {
      conditions.push("(p.first_name LIKE ? OR p.last_name LIKE ? OR p.service_id LIKE ?)");
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    if (rank) { conditions.push("p.rank = ?"); params.push(rank); }
    if (branch) { conditions.push("p.branch = ?"); params.push(branch); }
    if (unit_id) { conditions.push("p.unit_id = ?"); params.push(parseInt(unit_id)); }
    if (status) { conditions.push("p.status = ?"); params.push(status); }

    if (conditions.length > 0) whereClause = 'WHERE ' + conditions.join(' AND ');

    const allowedSorts = ['last_name', 'rank', 'branch', 'years_of_service', 'attrition_risk', 'service_id'];
    const sortCol = allowedSorts.includes(sort) ? sort : 'last_name';
    const sortOrder = order === 'DESC' ? 'DESC' : 'ASC';

    const totalResult = queryOne(`SELECT COUNT(*) as total FROM personnel p ${whereClause}`, params);
    const total = totalResult ? totalResult.total : 0;

    const personnel = queryAll(`
      SELECT p.*, u.unit_name, u.unit_code
      FROM personnel p
      LEFT JOIN units u ON p.unit_id = u.id
      ${whereClause}
      ORDER BY p.${sortCol} ${sortOrder}
      LIMIT ? OFFSET ?
    `, [...params, parseInt(limit), offset]);

    res.json({
      data: personnel,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) }
    });
  } catch (err) {
    console.error('Personnel list error:', err);
    res.status(500).json({ error: 'Failed to fetch personnel' });
  }
});

// GET /api/personnel/ranks
router.get('/ranks', (req, res) => {
  const ranks = queryAll('SELECT DISTINCT rank FROM personnel ORDER BY rank');
  res.json(ranks.map(r => r.rank));
});

// GET /api/personnel/:id
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const person = queryOne(`
      SELECT p.*, u.unit_name, u.unit_code, u.base_location as unit_location
      FROM personnel p LEFT JOIN units u ON p.unit_id = u.id WHERE p.id = ?
    `, [parseInt(id)]);

    if (!person) return res.status(404).json({ error: 'Personnel not found' });

    const skills = queryAll('SELECT * FROM skills WHERE personnel_id = ?', [parseInt(id)]);
    const training = queryAll('SELECT * FROM training_records WHERE personnel_id = ? ORDER BY start_date DESC', [parseInt(id)]);
    const medical = queryOne('SELECT * FROM medical_records WHERE personnel_id = ?', [parseInt(id)]);
    const performance = queryAll('SELECT * FROM performance_records WHERE personnel_id = ? ORDER BY assessment_year DESC', [parseInt(id)]);
    const postings = queryAll(`
      SELECT po.*, u.unit_name FROM postings po LEFT JOIN units u ON po.unit_id = u.id
      WHERE po.personnel_id = ? ORDER BY po.start_date DESC
    `, [parseInt(id)]);

    res.json({ ...person, skills, training, medical, performance, postings });
  } catch (err) {
    console.error('Personnel detail error:', err);
    res.status(500).json({ error: 'Failed to fetch personnel details' });
  }
});

// POST /api/personnel
router.post('/', authorizeRoles('admin', 'hr'), (req, res) => {
  try {
    const { service_id, first_name, last_name, rank, branch, unit_id, posting_location, date_of_birth, date_of_joining, gender, marital_status, education_level, service_type } = req.body;
    if (!service_id || !first_name || !last_name || !rank || !branch) {
      return res.status(400).json({ error: 'Required fields missing' });
    }

    const result = execute(`
      INSERT INTO personnel (service_id, first_name, last_name, rank, branch, unit_id, posting_location, date_of_birth, date_of_joining, gender, marital_status, education_level, service_type)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [service_id, first_name, last_name, rank, branch, unit_id || null, posting_location || null, date_of_birth || null, date_of_joining || null, gender || null, marital_status || null, education_level || null, service_type || null]);

    res.status(201).json({ success: true, id: result.lastInsertRowid, message: 'Personnel record created' });
  } catch (err) {
    console.error('Create personnel error:', err);
    res.status(500).json({ error: 'Failed to create personnel record' });
  }
});

// PUT /api/personnel/:id
router.put('/:id', authorizeRoles('admin', 'hr'), (req, res) => {
  try {
    const { id } = req.params;
    const fields = req.body;
    const allowedFields = ['first_name', 'last_name', 'rank', 'branch', 'unit_id', 'posting_location', 'gender', 'marital_status', 'education_level', 'service_type', 'status'];
    const updates = [];
    const values = [];

    for (const [key, value] of Object.entries(fields)) {
      if (allowedFields.includes(key)) { updates.push(`${key} = ?`); values.push(value); }
    }

    if (updates.length === 0) return res.status(400).json({ error: 'No valid fields to update' });

    updates.push("updated_at = CURRENT_TIMESTAMP");
    values.push(parseInt(id));
    execute(`UPDATE personnel SET ${updates.join(', ')} WHERE id = ?`, values);

    res.json({ success: true, message: 'Personnel record updated' });
  } catch (err) {
    console.error('Update personnel error:', err);
    res.status(500).json({ error: 'Failed to update personnel record' });
  }
});

// DELETE /api/personnel/:id
router.delete('/:id', authorizeRoles('admin'), (req, res) => {
  try {
    execute("UPDATE personnel SET status = 'Separated', updated_at = CURRENT_TIMESTAMP WHERE id = ?", [parseInt(req.params.id)]);
    res.json({ success: true, message: 'Personnel record deactivated' });
  } catch (err) {
    console.error('Delete personnel error:', err);
    res.status(500).json({ error: 'Failed to deactivate personnel record' });
  }
});

module.exports = router;
