exports.up = async function (knex) {
  await knex.schema.createTable('notes', (table) => {
    table.increments('id').primary();
    table.integer('owner_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.integer('folder_id').nullable().references('id').inTable('folders').onDelete('SET NULL');
    table.string('title', 500).notNullable();
    table.text('content_markdown').notNullable().defaultTo('');
    table.string('visibility', 10).notNullable().defaultTo('closed');
    table.string('public_token', 64).nullable().unique();
    table.timestamp('deleted_at', { useTz: true }).nullable();
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.index('owner_id');
    table.index('folder_id');
  });
  await knex.raw("ALTER TABLE notes ADD CONSTRAINT notes_visibility_check CHECK (visibility IN ('open','closed'))");
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('notes');
};
