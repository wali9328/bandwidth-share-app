const jwt = require('jsonwebtoken');
const JWT_SECRET = 'supersecret123';

exports.generateToken = (userId) => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '30d' });
};