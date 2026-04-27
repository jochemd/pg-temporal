import assert from 'node:assert';
import test from 'node:test';
import { types } from 'pg';
import parseDate from 'postgres-date';

import { getConnection } from './connect.js';

const instant1 = Temporal.Instant.from("1970-01-01T00+00:00");

test('Test the casting of instants', async (t) => {

  // 1114 is the OID for timestamp without time zone
  types.setTypeParser(1114, function (val) {
    const utc = val.endsWith(' BC')
      ? val.slice(0, -3) + 'Z BC'
      : val + 'Z'
    return parseDate(utc).toTemporalInstant()
  })

  // 1184 is the OID for timestamp with time zone
  types.setTypeParser(1184, function (val) {
    return parseDate(val).toTemporalInstant()
  })

  await t.test('It should cast a timestamp from a query to an Instant', async () => {
    const connection = await getConnection();
    const res = await connection.query('SELECT $1::timestamp as result', ['1970-01-01T00:00:00Z'])
    await connection.end()
    assert.equal(Temporal.Instant.compare(res.rows[0].result, instant1), 0)
  })

  await t.test('It should cast an Instant parameter to a timestamp', async () => {
    const connection = await getConnection();
    const res = await connection.query('SELECT $1::timestamp as result', [instant1])
    await connection.end()
    assert.equal(Temporal.Instant.compare(res.rows[0].result, instant1), 0)
  })

  await t.test('It should cast a timestamp with time zone from a query to an Instant', async () => {
    const connection = await getConnection();
    const res = await connection.query('SELECT $1::timestamptz as result', ['1970-01-01T00:00:00Z'])
    await connection.end()
    assert.equal(Temporal.Instant.compare(res.rows[0].result, instant1), 0)
  })

  await t.test('It should cast an Instant parameter to a timestamp with time zone', async () => {
    const connection = await getConnection();
    const res = await connection.query('SELECT $1::timestamptz as result', [instant1])
    await connection.end()
    assert.equal(Temporal.Instant.compare(res.rows[0].result, instant1), 0)
  })
})
