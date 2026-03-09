#!/usr/bin/env tsx
/**
 * Create the initial admin user for LingoLens
 * Usage: npx tsx scripts/create-admin.ts
 */

import { createUser, getUserByUsername } from '../lib/db'
import { hashPassword } from '../lib/auth/password'
import readline from 'readline'

const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
const question = (q: string): Promise<string> => new Promise(resolve => rl.question(q, resolve))

async function main() {
    console.log('\n🔐 LingoLens — Create Admin User\n')

    const username = await question('Admin username: ')
    const password = await question('Admin password: ')
    const displayName = await question('Display name (e.g. "Admin"): ')

    if (!username || !password || !displayName) {
        console.error('❌ All fields required.')
        process.exit(1)
    }

    const existing = getUserByUsername(username)
    if (existing) {
        console.error(`❌ User "${username}" already exists.`)
        process.exit(1)
    }

    const hash = await hashPassword(password)
    const user = createUser(username, hash, displayName, 'admin')

    console.log(`\n✅ Admin user created!`)
    console.log(`   ID: ${user.id}`)
    console.log(`   Username: ${user.username}`)
    console.log(`   Display Name: ${user.display_name}`)
    console.log(`   Role: ${user.role}`)
    console.log('\nYou can now log in at /login\n')

    rl.close()
}

main().catch(err => {
    console.error('Fatal error:', err)
    process.exit(1)
})
