const db = require('../config/database');

// Get dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    // Total shelters
    const sheltersResult = await db.query('SELECT COUNT(*) FROM shelters');
    const totalShelters = parseInt(sheltersResult.rows[0].count);

    // Total funding requests
    const requestsResult = await db.query('SELECT COUNT(*) FROM funding_requests');
    const totalRequests = parseInt(requestsResult.rows[0].count);

    // Requests by status
    const statusResult = await db.query(
      `SELECT status, COUNT(*) as count
       FROM funding_requests
       GROUP BY status`
    );

    const requestsByStatus = {};
    statusResult.rows.forEach(row => {
      requestsByStatus[row.status] = parseInt(row.count);
    });

    // Total funding amount requested
    const fundingResult = await db.query(
      'SELECT SUM(funding_amount) as total FROM funding_requests'
    );
    const totalFundingRequested = parseFloat(fundingResult.rows[0].total || 0);

    // Total approved funding
    const approvedResult = await db.query(
      "SELECT SUM(funding_amount) as total FROM funding_requests WHERE status = 'approved'"
    );
    const totalFundingApproved = parseFloat(approvedResult.rows[0].total || 0);

    // Recent requests
    const recentResult = await db.query(
      `SELECT fr.id, fr.project_title, fr.funding_amount, fr.status, fr.created_at,
              s.organization_name
       FROM funding_requests fr
       JOIN shelters s ON fr.shelter_id = s.id
       ORDER BY fr.created_at DESC
       LIMIT 10`
    );

    res.json({
      stats: {
        totalShelters,
        totalRequests,
        requestsByStatus,
        totalFundingRequested,
        totalFundingApproved,
        recentRequests: recentResult.rows
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ error: { message: 'Failed to fetch dashboard statistics' } });
  }
};

// Review funding request
const reviewFundingRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, reviewerNotes } = req.body;
    const reviewerId = req.user.id;

    // Validate status transition
    const validStatuses = ['under_review', 'approved', 'rejected', 'revision_requested'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: { message: 'Invalid status' } });
    }

    const result = await db.query(
      `UPDATE funding_requests
       SET status = $1, reviewed_by = $2, reviewed_at = CURRENT_TIMESTAMP, reviewer_notes = $3
       WHERE id = $4
       RETURNING *`,
      [status, reviewerId, reviewerNotes, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: { message: 'Funding request not found' } });
    }

    res.json({
      message: 'Funding request reviewed successfully',
      request: result.rows[0]
    });
  } catch (error) {
    console.error('Review funding request error:', error);
    res.status(500).json({ error: { message: 'Failed to review funding request' } });
  }
};

// Verify shelter
const verifyShelter = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      'UPDATE shelters SET is_verified = true WHERE id = $1 RETURNING *',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: { message: 'Shelter not found' } });
    }

    res.json({
      message: 'Shelter verified successfully',
      shelter: result.rows[0]
    });
  } catch (error) {
    console.error('Verify shelter error:', error);
    res.status(500).json({ error: { message: 'Failed to verify shelter' } });
  }
};

// Get all users
const getAllUsers = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT id, email, first_name, last_name, role, is_active, created_at
       FROM users
       ORDER BY created_at DESC`
    );

    res.json({ users: result.rows });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ error: { message: 'Failed to fetch users' } });
  }
};

// Update user role
const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    // Prevent changing own role
    if (parseInt(id) === req.user.id) {
      return res.status(400).json({ error: { message: 'Cannot change your own role' } });
    }

    const result = await db.query(
      'UPDATE users SET role = $1 WHERE id = $2 RETURNING id, email, first_name, last_name, role, is_active',
      [role, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: { message: 'User not found' } });
    }

    res.json({
      message: 'User role updated successfully',
      user: result.rows[0]
    });
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({ error: { message: 'Failed to update user role' } });
  }
};

// Toggle user status (activate/deactivate)
const toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;

    // Prevent deactivating own account
    if (parseInt(id) === req.user.id) {
      return res.status(400).json({ error: { message: 'Cannot deactivate your own account' } });
    }

    const result = await db.query(
      'UPDATE users SET is_active = NOT is_active WHERE id = $1 RETURNING id, email, first_name, last_name, role, is_active',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: { message: 'User not found' } });
    }

    res.json({
      message: `User ${result.rows[0].is_active ? 'activated' : 'deactivated'} successfully`,
      user: result.rows[0]
    });
  } catch (error) {
    console.error('Toggle user status error:', error);
    res.status(500).json({ error: { message: 'Failed to toggle user status' } });
  }
};

module.exports = {
  getDashboardStats,
  reviewFundingRequest,
  verifyShelter,
  getAllUsers,
  updateUserRole,
  toggleUserStatus
};
