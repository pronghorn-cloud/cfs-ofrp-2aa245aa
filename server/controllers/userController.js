const db = require('../config/database');

// Get user profile with shelter information
const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get user info
    const userResult = await db.query(
      'SELECT id, email, first_name, last_name, role, created_at FROM users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: { message: 'User not found' } });
    }

    const user = userResult.rows[0];

    // Get shelter info if exists
    const shelterResult = await db.query(
      'SELECT * FROM shelters WHERE user_id = $1',
      [userId]
    );

    const shelter = shelterResult.rows.length > 0 ? shelterResult.rows[0] : null;

    res.json({
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
        createdAt: user.created_at
      },
      shelter
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: { message: 'Failed to fetch profile' } });
  }
};

module.exports = {
  getProfile
};
