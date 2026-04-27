import assert from 'node:assert'
import test from 'node:test'
import {types} from 'pg'

import { getConnection } from './connect.js'

const time1 = new Temporal.PlainTime(12, 30, 45)

test('Test the casting of times', async (t) => {

  types.setTypeParser(1083, function (val) {
    return Temporal.PlainTime.from(val)
  })

  await t.test('It should cast a time from a query to a PlainTime', async () => {
    const connection = await getConnection();
    const res = await connection.query('SELECT $1::time as result', ['12:30:45'])
    await connection.end()
    assert.equal(Temporal.PlainTime.compare(res.rows[0].result, time1), 0)
  })

  await t.test('It should cast a PlainTime parameter', async () => {
    const connection = await getConnection();
    const res = await connection.query('SELECT $1::time as result', [time1])
    await connection.end()
    assert.equal(Temporal.PlainTime.compare(res.rows[0].result, time1), 0)
  })
})
