const EventEmitter = require('events');

const appEvents = new EventEmitter();

appEvents.on('userRegistered', (user) => {
  console.log('[EVENT] userRegistered -> ' + user.username + ' (' + user.email + ')');
});

appEvents.on('noteCreated', (note) => {
  console.log('[EVENT] noteCreated -> "' + note.title + '" by user ' + note.ownerId);
});

module.exports = appEvents;
