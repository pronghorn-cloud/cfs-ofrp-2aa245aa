const db = require('../config/database');
const fs = require('fs');
const path = require('path');

// Get all funding requests for user's shelter
const getMyRequests = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get user's shelter
    const shelter = await db.query(
      'SELECT id FROM shelters WHERE user_id = $1',
      [userId]
    );

    if (shelter.rows.length === 0) {
      return res.status(404).json({
        error: { message: 'No shelter found. Please create a shelter profile first.' }
      });
    }

    const shelterId = shelter.rows[0].id;

    const result = await db.query(
      `SELECT fr.*, s.organization_name
       FROM funding_requests fr
       JOIN shelters s ON fr.shelter_id = s.id
       WHERE fr.shelter_id = $1
       ORDER BY fr.created_at DESC`,
      [shelterId]
    );

    res.json({ requests: result.rows });
  } catch (error) {
    console.error('Get my requests error:', error);
    res.status(500).json({ error: { message: 'Failed to fetch funding requests' } });
  }
};

// Get all funding requests (admin/reviewer)
const getAllRequests = async (req, res) => {
  try {
    const { status, requestType } = req.query;

    let query = `
      SELECT fr.*, s.organization_name, s.organization_type,
             u.first_name as reviewer_first_name, u.last_name as reviewer_last_name
      FROM funding_requests fr
      JOIN shelters s ON fr.shelter_id = s.id
      LEFT JOIN users u ON fr.reviewed_by = u.id
      WHERE 1=1
    `;
    const params = [];
    let paramCount = 1;

    if (status) {
      query += ` AND fr.status = $${paramCount}`;
      params.push(status);
      paramCount++;
    }

    if (requestType) {
      query += ` AND fr.request_type = $${paramCount}`;
      params.push(requestType);
      paramCount++;
    }

    query += ' ORDER BY fr.created_at DESC';

    const result = await db.query(query, params);
    res.json({ requests: result.rows });
  } catch (error) {
    console.error('Get all requests error:', error);
    res.status(500).json({ error: { message: 'Failed to fetch funding requests' } });
  }
};

// Get funding request by ID
const getRequestById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      `SELECT fr.*, s.organization_name, s.organization_type, s.user_id as shelter_user_id,
              u.first_name as reviewer_first_name, u.last_name as reviewer_last_name
       FROM funding_requests fr
       JOIN shelters s ON fr.shelter_id = s.id
       LEFT JOIN users u ON fr.reviewed_by = u.id
       WHERE fr.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: { message: 'Funding request not found' } });
    }

    const request = result.rows[0];

    // Check access: owner or admin/reviewer
    if (
      req.user.role !== 'admin' &&
      req.user.role !== 'reviewer' &&
      request.shelter_user_id !== req.user.id
    ) {
      return res.status(403).json({ error: { message: 'Access denied' } });
    }

    res.json({ request });
  } catch (error) {
    console.error('Get request by ID error:', error);
    res.status(500).json({ error: { message: 'Failed to fetch funding request' } });
  }
};

// Create funding request
const createRequest = async (req, res) => {
  try {
    const {
      shelterId,
      requestType,
      fundingAmount,
      projectTitle,
      projectDescription,
      projectObjectives,
      targetPopulation,
      numberBeneficiaries,
      timelineStart,
      timelineEnd,
      budgetBreakdown,
      otherFundingSources,
      expectedOutcomes,
      sustainabilityPlan
    } = req.body;

    // Verify shelter ownership
    const shelter = await db.query(
      'SELECT user_id FROM shelters WHERE id = $1',
      [shelterId]
    );

    if (shelter.rows.length === 0) {
      return res.status(404).json({ error: { message: 'Shelter not found' } });
    }

    if (shelter.rows[0].user_id !== req.user.id) {
      return res.status(403).json({ error: { message: 'Access denied' } });
    }

    const result = await db.query(
      `INSERT INTO funding_requests (
        shelter_id, request_type, funding_amount, project_title, project_description,
        project_objectives, target_population, number_beneficiaries, timeline_start,
        timeline_end, budget_breakdown, other_funding_sources, expected_outcomes,
        sustainability_plan, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
      RETURNING *`,
      [
        shelterId, requestType, fundingAmount, projectTitle, projectDescription,
        projectObjectives, targetPopulation, numberBeneficiaries, timelineStart,
        timelineEnd, JSON.stringify(budgetBreakdown), otherFundingSources ? JSON.stringify(otherFundingSources) : null,
        expectedOutcomes, sustainabilityPlan, 'draft'
      ]
    );

    res.status(201).json({
      message: 'Funding request created successfully',
      request: result.rows[0]
    });
  } catch (error) {
    console.error('Create request error:', error);
    res.status(500).json({ error: { message: 'Failed to create funding request' } });
  }
};

// Update funding request
const updateRequest = async (req, res) => {
  try {
    const { id } = req.params;

    // Check ownership
    const request = await db.query(
      `SELECT fr.shelter_id, s.user_id
       FROM funding_requests fr
       JOIN shelters s ON fr.shelter_id = s.id
       WHERE fr.id = $1`,
      [id]
    );

    if (request.rows.length === 0) {
      return res.status(404).json({ error: { message: 'Funding request not found' } });
    }

    if (request.rows[0].user_id !== req.user.id) {
      return res.status(403).json({ error: { message: 'Access denied' } });
    }

    const fields = [];
    const values = [];
    let paramCount = 1;

    const allowedFields = [
      'requestType', 'fundingAmount', 'projectTitle', 'projectDescription',
      'projectObjectives', 'targetPopulation', 'numberBeneficiaries',
      'timelineStart', 'timelineEnd', 'budgetBreakdown', 'otherFundingSources',
      'expectedOutcomes', 'sustainabilityPlan'
    ];

    const dbFieldMap = {
      requestType: 'request_type',
      fundingAmount: 'funding_amount',
      projectTitle: 'project_title',
      projectDescription: 'project_description',
      projectObjectives: 'project_objectives',
      targetPopulation: 'target_population',
      numberBeneficiaries: 'number_beneficiaries',
      timelineStart: 'timeline_start',
      timelineEnd: 'timeline_end',
      budgetBreakdown: 'budget_breakdown',
      otherFundingSources: 'other_funding_sources',
      expectedOutcomes: 'expected_outcomes',
      sustainabilityPlan: 'sustainability_plan'
    };

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        const dbField = dbFieldMap[field] || field;
        fields.push(`${dbField} = $${paramCount}`);
        
        // Handle JSON fields
        if (field === 'budgetBreakdown' || field === 'otherFundingSources') {
          values.push(JSON.stringify(req.body[field]));
        } else {
          values.push(req.body[field]);
        }
        paramCount++;
      }
    }

    if (fields.length === 0) {
      return res.status(400).json({ error: { message: 'No fields to update' } });
    }

    values.push(id);
    const query = `UPDATE funding_requests SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`;

    const result = await db.query(query, values);

    res.json({
      message: 'Funding request updated successfully',
      request: result.rows[0]
    });
  } catch (error) {
    console.error('Update request error:', error);
    res.status(500).json({ error: { message: 'Failed to update funding request' } });
  }
};

// Submit funding request for review
const submitRequest = async (req, res) => {
  try {
    const { id } = req.params;

    // Check ownership
    const request = await db.query(
      `SELECT fr.status, s.user_id
       FROM funding_requests fr
       JOIN shelters s ON fr.shelter_id = s.id
       WHERE fr.id = $1`,
      [id]
    );

    if (request.rows.length === 0) {
      return res.status(404).json({ error: { message: 'Funding request not found' } });
    }

    if (request.rows[0].user_id !== req.user.id) {
      return res.status(403).json({ error: { message: 'Access denied' } });
    }

    if (request.rows[0].status !== 'draft' && request.rows[0].status !== 'revision_requested') {
      return res.status(400).json({ error: { message: 'Only draft or revision requested applications can be submitted' } });
    }

    const result = await db.query(
      `UPDATE funding_requests
       SET status = 'pending', submitted_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING *`,
      [id]
    );

    res.json({
      message: 'Funding request submitted successfully',
      request: result.rows[0]
    });
  } catch (error) {
    console.error('Submit request error:', error);
    res.status(500).json({ error: { message: 'Failed to submit funding request' } });
  }
};

// Upload documents
const uploadDocuments = async (req, res) => {
  try {
    const { id } = req.params;
    const files = req.files;

    if (!files || files.length === 0) {
      return res.status(400).json({ error: { message: 'No files uploaded' } });
    }

    // Check ownership
    const request = await db.query(
      `SELECT s.user_id
       FROM funding_requests fr
       JOIN shelters s ON fr.shelter_id = s.id
       WHERE fr.id = $1`,
      [id]
    );

    if (request.rows.length === 0) {
      return res.status(404).json({ error: { message: 'Funding request not found' } });
    }

    if (request.rows[0].user_id !== req.user.id) {
      return res.status(403).json({ error: { message: 'Access denied' } });
    }

    // Insert document records
    const documents = [];
    for (const file of files) {
      const result = await db.query(
        `INSERT INTO funding_request_documents (
          funding_request_id, document_type, file_name, file_path, file_size, mime_type
        ) VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *`,
        [id, 'supporting_document', file.originalname, file.filename, file.size, file.mimetype]
      );
      documents.push(result.rows[0]);
    }

    res.status(201).json({
      message: 'Documents uploaded successfully',
      documents
    });
  } catch (error) {
    console.error('Upload documents error:', error);
    res.status(500).json({ error: { message: 'Failed to upload documents' } });
  }
};

// Get documents for a request
const getDocuments = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      'SELECT * FROM funding_request_documents WHERE funding_request_id = $1 ORDER BY uploaded_at DESC',
      [id]
    );

    res.json({ documents: result.rows });
  } catch (error) {
    console.error('Get documents error:', error);
    res.status(500).json({ error: { message: 'Failed to fetch documents' } });
  }
};

// Delete document
const deleteDocument = async (req, res) => {
  try {
    const { documentId } = req.params;

    // Get document and check ownership
    const result = await db.query(
      `SELECT d.file_path, s.user_id
       FROM funding_request_documents d
       JOIN funding_requests fr ON d.funding_request_id = fr.id
       JOIN shelters s ON fr.shelter_id = s.id
       WHERE d.id = $1`,
      [documentId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: { message: 'Document not found' } });
    }

    if (result.rows[0].user_id !== req.user.id) {
      return res.status(403).json({ error: { message: 'Access denied' } });
    }

    // Delete file from filesystem
    const filePath = path.join(__dirname, '../../uploads', result.rows[0].file_path);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Delete from database
    await db.query('DELETE FROM funding_request_documents WHERE id = $1', [documentId]);

    res.json({ message: 'Document deleted successfully' });
  } catch (error) {
    console.error('Delete document error:', error);
    res.status(500).json({ error: { message: 'Failed to delete document' } });
  }
};

// Delete funding request
const deleteRequest = async (req, res) => {
  try {
    const { id } = req.params;

    // Check ownership
    const request = await db.query(
      `SELECT s.user_id
       FROM funding_requests fr
       JOIN shelters s ON fr.shelter_id = s.id
       WHERE fr.id = $1`,
      [id]
    );

    if (request.rows.length === 0) {
      return res.status(404).json({ error: { message: 'Funding request not found' } });
    }

    if (request.rows[0].user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: { message: 'Access denied' } });
    }

    // Delete associated documents from filesystem
    const documents = await db.query(
      'SELECT file_path FROM funding_request_documents WHERE funding_request_id = $1',
      [id]
    );

    for (const doc of documents.rows) {
      const filePath = path.join(__dirname, '../../uploads', doc.file_path);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    // Delete from database (cascade will handle documents)
    await db.query('DELETE FROM funding_requests WHERE id = $1', [id]);

    res.json({ message: 'Funding request deleted successfully' });
  } catch (error) {
    console.error('Delete request error:', error);
    res.status(500).json({ error: { message: 'Failed to delete funding request' } });
  }
};

module.exports = {
  getMyRequests,
  getAllRequests,
  getRequestById,
  createRequest,
  updateRequest,
  submitRequest,
  uploadDocuments,
  getDocuments,
  deleteDocument,
  deleteRequest
};
