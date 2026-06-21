exports.up = function (knex) {
  return knex.schema.createTable('tags', (table) => {
    table.increments('id').primary();
    table.integer('owner_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.string('name', 100).notNullable();
    table.unique(['owner_id', 'name']);
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('tags');
};
