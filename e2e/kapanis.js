import { existsSync, readFileSync, rmSync } from 'node:fs'
import mysql from 'mysql2/promise'
import { DURUM, TEST_DB } from './yardim.js'

export default async function kapanis() {
  if (existsSync(DURUM)) {
    const { pid } = JSON.parse(readFileSync(DURUM, 'utf8'))
    try {
      process.kill(pid)
    } catch {
      // süreç zaten kapanmış
    }
    rmSync(DURUM)
  }
  const kok = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  })
  await kok.query(`DROP DATABASE IF EXISTS \`${TEST_DB}\``)
  await kok.end()
}
