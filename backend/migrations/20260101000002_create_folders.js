exports.up = function (knex) {
  return knex.schema.createTable('folders', (table) => {
    table.increments('id').primary();
    table.integer('owner_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.integer('parent_id').nullable().references('id').inTable('folders').onDelete('CASCADE');
    table.string('name', 255).notNullable();
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.index('owner_id');
    table.index('parent_id');
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('folders');
};
