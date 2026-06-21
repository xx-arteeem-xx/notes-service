exports.up = async function (knex) {
  await knex.schema.createTable('note_shares', (table) => {
    table.increments('id').primary();
    table.integer('note_id').notNullable().references('id').inTable('notes').onDelete('CASCADE');
    table.integer('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.string('role', 10).notNullable().defaultTo('editor');
    table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.unique(['note_id', 'user_id']);
    table.index('user_id');
    table.index('note_id');
  });
  await knex.raw("ALTER TABLE note_shares ADD CONSTRAINT note_shares_role_check CHECK (role IN ('editor','viewer'))");
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('note_shares');
};
