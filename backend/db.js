const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'users.json');
let users = {};

if (fs.existsSync(dbPath)) {
  try {
    users = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
  } catch (err) {
    console.error('Invalid users.json, starting fresh');
    users = {};
  }
} else {
  fs.writeFileSync(dbPath, JSON.stringify(users, null, 2));
}

// Save on changes
function save() {
  fs.writeFileSync(dbPath, JSON.stringify(users, null, 2));
}

module.exports = {
  run: (sql, params, callback) => {
    // Skip for now — we don't need complex queries
    callback(null);
  },
  get: (sql, params, callback) => {
    // For payouts: get user by id
    const userId = params[0];
    const user = users[userId] || { balance: 0, totalGB: 0, paypalEmail: '' };
    callback(null, user);
  },
  all: (sql, callback) => {
    callback(null, Object.values(users));
  },
  // Simple update for demo
  updateUser: (userId, updates) => {
    users[userId] = { ...users[userId], ...updates };
    save();
  }
};