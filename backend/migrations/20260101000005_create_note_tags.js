exports.up = function (knex) {
  return knex.schema.createTable('note_tags', (table) => {
    table.integer('note_id').notNullable().references('id').inTable('notes').onDelete('CASCADE');
    table.integer('tag_id').notNullable().references('id').inTable('tags').onDelete('CASCADE');
    table.primary(['note_id', 'tag_id']);
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('note_tags');
};
