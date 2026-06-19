const fs = require('fs');
const path = require('path');
const mysql = require('mysql2');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const connection = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  multipleStatements: true
});

const sqlFile = path.join(__dirname, 'database.sql');
const sql = fs.readFileSync(sqlFile, 'utf8');

console.log('🚀 Starting database seed...');

connection.connect((err) => {
  if (err) {
    console.error('❌ Connection failed:', err.message);
    process.exit(1);
  }
  console.log('✅ Connected to MySQL');

  connection.query(sql, (err) => {
    if (err) {
      console.error('❌ Seed failed:', err.message);
      connection.end();
      process.exit(1);
    }
    console.log('✅ Database seeded successfully!');
    console.log('📊 Created: users, wards, staff, bins, pickup_history, notifications');
    console.log('🔑 Default login: admin / password');
    connection.end();
  });
});
