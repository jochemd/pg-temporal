import { Client } from 'pg'

export const getConnection = async () => {
  const options = {
    user: 'root',
    password: 'root',
    host: '127.0.0.1',
    port: 5432,
    database: 'temporal',
  }
  return await new Client(options).connect()
}
  