exports.up = function (knex) {
  return knex.schema.createTable('note_locks', (table) => {
    table.integer('note_id').primary().references('id').inTable('notes').onDelete('CASCADE');
    table.integer('locked_by').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.timestamp('expires_at', { useTz: true }).notNullable();
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('note_locks');
};
