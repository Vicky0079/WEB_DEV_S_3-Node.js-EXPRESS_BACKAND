const express = require('express');
const { createNote, getNotesByOwner, updateNote, deleteNote } = require('../models/noteModel');
const verifyToken = require('../middleware/authMiddleware');
const appEvents = require('../events/eventEmitter');

const router = express.Router();

router.use(verifyToken);

function isValidId(id) {
  return /^[0-9a-fA-F]{24}$/.test(id);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

router.post('/', async (req, res) => {
  try {
    const { title, content } = req.body || {};
    if (!isNonEmptyString(title) || !isNonEmptyString(content)) {
      return res.status(400).json({ message: 'title and content are required.' });
    }

    const note = await createNote(req.user.id, title.trim(), content.trim());

    appEvents.emit('noteCreated', { title: note.title, ownerId: req.user.id });

    res.status(201).json({ message: 'Note created.', note: note });
  } catch (err) {
    console.error('Create note error:', err.message);
    res.status(500).json({ message: 'Server error while creating note.' });
  }
});

router.get('/', async (req, res) => {
  try {
    const notes = await getNotesByOwner(req.user.id);
    res.json({ count: notes.length, notes: notes });
  } catch (err) {
    console.error('Get notes error:', err.message);
    res.status(500).json({ message: 'Server error while fetching notes.' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid note ID.' });
    }

    const { title, content } = req.body || {};
    const fields = {};
    if (title !== undefined) {
      if (!isNonEmptyString(title)) {
        return res.status(400).json({ message: 'title must be a non-empty string.' });
      }
      fields.title = title.trim();
    }
    if (content !== undefined) {
      if (!isNonEmptyString(content)) {
        return res.status(400).json({ message: 'content must be a non-empty string.' });
      }
      fields.content = content.trim();
    }
    if (Object.keys(fields).length === 0) {
      return res.status(400).json({ message: 'Provide title and/or content to update.' });
    }

    const note = await updateNote(req.params.id, req.user.id, fields);
    if (!note) {
      return res.status(404).json({ message: 'Note not found.' });
    }
    res.json({ message: 'Note updated.', note: note });
  } catch (err) {
    console.error('Update note error:', err.message);
    res.status(500).json({ message: 'Server error while updating note.' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid note ID.' });
    }

    const deleted = await deleteNote(req.params.id, req.user.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Note not found.' });
    }
    res.json({ message: 'Note deleted.' });
  } catch (err) {
    console.error('Delete note error:', err.message);
    res.status(500).json({ message: 'Server error while deleting note.' });
  }
});

module.exports = router;
