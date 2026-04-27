import assert from 'node:assert'
import test from 'node:test'

import { Client } from 'pg'
import { getConnection } from './connect.js'

test('Test the database connection', async (t) => {
  await t.test('It should connect to the database', async () => {
    const connection = await getConnection();
    const res = await connection.query('SELECT $1::text as message', ['Hello world!'])
    await connection.end()
    assert.equal(res.rows[0].message, 'Hello world!')
  })
})
