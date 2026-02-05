require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('../config/database');

async function seed() {
  try {
    console.log('Starting database seeding...');
    
    // Create admin user
    const hashedPassword = await bcrypt.hash('admin123', 10);
    const adminResult = await db.query(
      `INSERT INTO users (email, password_hash, first_name, last_name, role)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO NOTHING
       RETURNING id`,
      ['admin@example.com', hashedPassword, 'Admin', 'User', 'admin']
    );
    
    if (adminResult.rows.length > 0) {
      console.log('✅ Admin user created (email: admin@example.com, password: admin123)');
    } else {
      console.log('ℹ️  Admin user already exists');
    }
    
    // Create sample user
    const userPassword = await bcrypt.hash('user123', 10);
    const userResult = await db.query(
      `INSERT INTO users (email, password_hash, first_name, last_name, role)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO NOTHING
       RETURNING id`,
      ['user@example.com', userPassword, 'Jane', 'Doe', 'user']
    );
    
    if (userResult.rows.length > 0) {
      console.log('✅ Sample user created (email: user@example.com, password: user123)');
      
      // Create sample shelter for the user
      const shelterId = userResult.rows[0].id;
      await db.query(
        `INSERT INTO shelters (user_id, organization_name, organization_type, address_street, address_city, address_province, address_postal_code, phone, email, contact_person, contact_phone, contact_email, year_established, capacity, services_offered)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
        [
          shelterId,
          'Hope Haven Women\'s Shelter',
          'existing',
          '123 Main Street',
          'Toronto',
          'Ontario',
          'M5V 2T6',
          '416-555-0100',
          'info@hopehaven.org',
          'Jane Doe',
          '416-555-0101',
          'jane@hopehaven.org',
          2015,
          25,
          '{"Emergency Housing","Counseling","Legal Support","Job Training"}'
        ]
      );
      console.log('✅ Sample shelter created');
    } else {
      console.log('ℹ️  Sample user already exists');
    }
    
    console.log('\n✅ Database seeding completed successfully!');
    console.log('\n📝 Login credentials:');
    console.log('   Admin: admin@example.com / admin123');
    console.log('   User:  user@example.com / user123');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seed();
