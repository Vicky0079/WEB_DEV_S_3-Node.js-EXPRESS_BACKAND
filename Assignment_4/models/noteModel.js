const { ObjectId } = require('mongodb');
const { getDB } = require('../config/db');

function notes() {
  return getDB().collection('notes');
}

async function createNote(ownerId, title, content) {
  const note = {
    title: title,
    content: content,
    ownerId: new ObjectId(ownerId), 
    createdAt: new Date(),
    updatedAt: new Date()
  };
  const result = await notes().insertOne(note);
  note._id = result.insertedId;
  return note;
}

async function getNotesByOwner(ownerId) {
  return await notes().find({ ownerId: new ObjectId(ownerId) }).sort({ createdAt: -1 }).toArray();
}

async function updateNote(noteId, ownerId, fields) {
  const filter = { _id: new ObjectId(noteId), ownerId: new ObjectId(ownerId) };
  fields.updatedAt = new Date();
  const result = await notes().updateOne(filter, { $set: fields });
  if (result.matchedCount === 0) {
    return null;
  }
  return await notes().findOne(filter);
}

async function deleteNote(noteId, ownerId) {
  const filter = { _id: new ObjectId(noteId), ownerId: new ObjectId(ownerId) };
  const result = await notes().deleteOne(filter);
  return result.deletedCount === 1;
}

module.exports = { createNote, getNotesByOwner, updateNote, deleteNote };
