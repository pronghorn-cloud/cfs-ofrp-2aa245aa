const db = require('../config/database');

// Get all shelters
const getAllShelters = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT s.*, u.email as user_email, u.first_name, u.last_name
       FROM shelters s
       JOIN users u ON s.user_id = u.id
       ORDER BY s.created_at DESC`
    );

    res.json({ shelters: result.rows });
  } catch (error) {
    console.error('Get all shelters error:', error);
    res.status(500).json({ error: { message: 'Failed to fetch shelters' } });
  }
};

// Get user's shelter
const getMyShelter = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await db.query(
      'SELECT * FROM shelters WHERE user_id = $1',
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: { message: 'No shelter found for this user' }
      });
    }

    res.json({ shelter: result.rows[0] });
  } catch (error) {
    console.error('Get my shelter error:', error);
    res.status(500).json({ error: { message: 'Failed to fetch shelter' } });
  }
};

// Get shelter by ID
const getShelterById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      'SELECT * FROM shelters WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: { message: 'Shelter not found' }
      });
    }

    // Check if user owns this shelter or is admin
    if (req.user.role !== 'admin' && result.rows[0].user_id !== req.user.id) {
      return res.status(403).json({
        error: { message: 'Access denied' }
      });
    }

    res.json({ shelter: result.rows[0] });
  } catch (error) {
    console.error('Get shelter by ID error:', error);
    res.status(500).json({ error: { message: 'Failed to fetch shelter' } });
  }
};

// Create shelter
const createShelter = async (req, res) => {
  try {
    const userId = req.user.id;

    // Check if user already has a shelter
    const existing = await db.query(
      'SELECT id FROM shelters WHERE user_id = $1',
      [userId]
    );

    if (existing.rows.length > 0) {
      return res.status(400).json({
        error: { message: 'User already has a shelter registered' }
      });
    }

    const {
      organizationName,
      legalName,
      registrationNumber,
      organizationType,
      addressStreet,
      addressCity,
      addressProvince,
      addressPostalCode,
      phone,
      email,
      website,
      executiveDirector,
      contactPerson,
      contactPhone,
      contactEmail,
      yearEstablished,
      capacity,
      servicesOffered
    } = req.body;

    const result = await db.query(
      `INSERT INTO shelters (
        user_id, organization_name, legal_name, registration_number, organization_type,
        address_street, address_city, address_province, address_postal_code,
        phone, email, website, executive_director, contact_person, contact_phone,
        contact_email, year_established, capacity, services_offered
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
      RETURNING *`,
      [
        userId, organizationName, legalName, registrationNumber, organizationType,
        addressStreet, addressCity, addressProvince, addressPostalCode,
        phone, email, website, executiveDirector, contactPerson, contactPhone,
        contactEmail, yearEstablished, capacity, servicesOffered
      ]
    );

    res.status(201).json({
      message: 'Shelter created successfully',
      shelter: result.rows[0]
    });
  } catch (error) {
    console.error('Create shelter error:', error);
    res.status(500).json({ error: { message: 'Failed to create shelter' } });
  }
};

// Update shelter
const updateShelter = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Check ownership
    const shelter = await db.query(
      'SELECT user_id FROM shelters WHERE id = $1',
      [id]
    );

    if (shelter.rows.length === 0) {
      return res.status(404).json({ error: { message: 'Shelter not found' } });
    }

    if (req.user.role !== 'admin' && shelter.rows[0].user_id !== userId) {
      return res.status(403).json({ error: { message: 'Access denied' } });
    }

    const fields = [];
    const values = [];
    let paramCount = 1;

    // Build dynamic update query
    const allowedFields = [
      'organizationName', 'legalName', 'registrationNumber', 'organizationType',
      'addressStreet', 'addressCity', 'addressProvince', 'addressPostalCode',
      'phone', 'email', 'website', 'executiveDirector', 'contactPerson',
      'contactPhone', 'contactEmail', 'yearEstablished', 'capacity', 'servicesOffered'
    ];

    const dbFieldMap = {
      organizationName: 'organization_name',
      legalName: 'legal_name',
      registrationNumber: 'registration_number',
      organizationType: 'organization_type',
      addressStreet: 'address_street',
      addressCity: 'address_city',
      addressProvince: 'address_province',
      addressPostalCode: 'address_postal_code',
      executiveDirector: 'executive_director',
      contactPerson: 'contact_person',
      contactPhone: 'contact_phone',
      contactEmail: 'contact_email',
      yearEstablished: 'year_established',
      servicesOffered: 'services_offered'
    };

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        const dbField = dbFieldMap[field] || field;
        fields.push(`${dbField} = $${paramCount}`);
        values.push(req.body[field]);
        paramCount++;
      }
    }

    if (fields.length === 0) {
      return res.status(400).json({ error: { message: 'No fields to update' } });
    }

    values.push(id);
    const query = `UPDATE shelters SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`;

    const result = await db.query(query, values);

    res.json({
      message: 'Shelter updated successfully',
      shelter: result.rows[0]
    });
  } catch (error) {
    console.error('Update shelter error:', error);
    res.status(500).json({ error: { message: 'Failed to update shelter' } });
  }
};

// Delete shelter
const deleteShelter = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Check ownership
    const shelter = await db.query(
      'SELECT user_id FROM shelters WHERE id = $1',
      [id]
    );

    if (shelter.rows.length === 0) {
      return res.status(404).json({ error: { message: 'Shelter not found' } });
    }

    if (req.user.role !== 'admin' && shelter.rows[0].user_id !== userId) {
      return res.status(403).json({ error: { message: 'Access denied' } });
    }

    await db.query('DELETE FROM shelters WHERE id = $1', [id]);

    res.json({ message: 'Shelter deleted successfully' });
  } catch (error) {
    console.error('Delete shelter error:', error);
    res.status(500).json({ error: { message: 'Failed to delete shelter' } });
  }
};

module.exports = {
  getAllShelters,
  getMyShelter,
  getShelterById,
  createShelter,
  updateShelter,
  deleteShelter
};
