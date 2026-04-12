#!/usr/bin/env tsx
/**
 * Reset a user's password
 * Usage: npx tsx scripts/reset-password.ts
 */
import { getUserByUsername, getDb } from '../lib/db'
import { hashPassword } from '../lib/auth/password'
import readline from 'readline'

const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
const question = (q: string): Promise<string> => new Promise(resolve => rl.question(q, resolve))

async function main() {
    console.log('\n🔑 LingoLens — Reset Password\n')

    const username = await question('Username: ')
    const user = getUserByUsername(username)
    if (!user) { console.error(`❌ User "${username}" not found.`); process.exit(1) }

    console.log(`   Found: ${user.display_name} (${user.role})`)

    const newPassword = await question('New password: ')
    if (!newPassword) { console.error('❌ Password required.'); process.exit(1) }

    const hash = await hashPassword(newPassword)
    const db = getDb()
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hash, user.id)

    console.log(`\n✅ Password updated for "${username}"!\n`)
    rl.close()
}

main().catch(err => { console.error('Fatal error:', err); process.exit(1) })
