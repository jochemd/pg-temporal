import assert from 'node:assert'
import test from 'node:test'
import {types} from 'pg'

import { getConnection } from './connect.js'

const date1 = new Temporal.PlainDate(2026, 4, 25)
const interval1Day = Temporal.Duration.from({ days: 1 });

test('Test the casting of dates', async (t) => {

  types.setTypeParser(1082, function (val) {
    return Temporal.PlainDate.from(val)
  })

  await t.test('It should cast a date from a query to a PlainDate', async () => {
    const connection = await getConnection();
    const res = await connection.query('SELECT $1::date as result', ['2026-04-25'])
    await connection.end()
    assert.equal(Temporal.PlainDate.compare(res.rows[0].result, date1), 0)
  })

  await t.test('It should work with an explicit cast of a PlainDate parameter', async () => {
    const connection = await getConnection();
    const res = await connection.query('SELECT $1::date as result', [date1])
    await connection.end()
    assert.equal(Temporal.PlainDate.compare(res.rows[0].result, date1), 0)
  })

  await t.test('It should do arithmetic the same way', async () => {
    const connection = await getConnection();
    const res = await connection.query('SELECT ($1::date + $2::interval)::date as result', [date1, interval1Day.toString()])
    await connection.end()
    assert.equal(Temporal.PlainDate.compare(res.rows[0].result, date1.add(interval1Day)), 0)
  })
})
