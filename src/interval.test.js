import assert from 'node:assert'
import test from 'node:test'
import {types} from 'pg'

import { getConnection } from './connect.js'

const interval1 = new Temporal.Duration(1, 2, 0, 25, 5, 6, 7, 8)
const interval1Day = Temporal.Duration.from({ days: 1 });

test('Test the casting of intervals', async (t) => {

  types.setTypeParser(1186, function (val) {
    return Temporal.Duration.from(val)
  })

  await t.test('It should cast an interval from a query to a Duration', async () => {
    const connection = await getConnection();
    await connection.query('SET intervalstyle=iso_8601')
    const res = await connection.query('SELECT $1::interval as result', ['1 years 2 months 3 weeks 4 days 5 hours 6 minutes 7 seconds 8 milliseconds'])
    await connection.end()
    assert.equal(Temporal.Duration.compare(res.rows[0].result, interval1), 0)
  })

  await t.test('It does not cast a Duration parameter but requires explicit toString()', async () => {
    const connection = await getConnection();
    await connection.query('SET intervalstyle=iso_8601')
    const res = await connection.query('SELECT $1::interval as result', [interval1.toString()])
    await connection.end()
    assert.equal(Temporal.Duration.compare(res.rows[0].result, interval1), 0)
  })

  await t.test('It should do arithmetic the same way', async () => {
    const connection = await getConnection();
    await connection.query('SET intervalstyle=iso_8601')
    const res = await connection.query('SELECT ($1::interval + $2::interval)::interval as result', [interval1Day.toString(), interval1Day.toString()])
    await connection.end()
    assert.equal(Temporal.Duration.compare(res.rows[0].result, interval1Day.add(interval1Day)), 0)
  })
})
