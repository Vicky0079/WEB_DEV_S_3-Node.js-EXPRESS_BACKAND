const { getDB } = require('../config/db');

function users() {
  return getDB().collection('users');
}

async function createUser(username, email, passwordHash) {
  const user = {
    username: username,
    email: email,
    password: passwordHash, 
    role: 'user',
    createdAt: new Date()
  };
  const result = await users().insertOne(user);
  return { _id: result.insertedId, username: username, email: email, role: 'user' };
}

async function findUserByEmail(email) {
  return await users().findOne({ email: email });
}

async function findUserByUsername(username) {
  return await users().findOne({ username: username });
}

async function getAllUsers() {
  return await users().find({}, { projection: { password: 0 } }).toArray();
}

module.exports = { createUser, findUserByEmail, findUserByUsername, getAllUsers };
