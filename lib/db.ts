import Database from 'better-sqlite3'
import path from 'path'
import fs from 'fs'

// Store SQLite file in project root (next to package.json)
const DB_DIR = path.join(process.cwd(), 'data')
const DB_PATH = path.join(DB_DIR, 'lingolens.db')

let db: Database.Database | null = null

export function getDb(): Database.Database {
    if (db) return db

    // Ensure data directory exists
    if (!fs.existsSync(DB_DIR)) {
        fs.mkdirSync(DB_DIR, { recursive: true })
    }

    db = new Database(DB_PATH)

    // Enable WAL mode for better concurrency
    db.pragma('journal_mode = WAL')
    db.pragma('foreign_keys = ON')

    // Run migrations
    runMigrations(db)

    return db
}

function runMigrations(db: Database.Database) {
    // Users table
    db.exec(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL COLLATE NOCASE,
            password_hash TEXT NOT NULL,
            display_name TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('admin', 'user')),
            is_active INTEGER NOT NULL DEFAULT 1,
            created_at TEXT NOT NULL DEFAULT (datetime('now'))
        )
    `)

    // User progress table (mirrors UserProgress type)
    db.exec(`
        CREATE TABLE IF NOT EXISTS user_progress (
            user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
            data TEXT NOT NULL DEFAULT '{}',
            updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        )
    `)

    // User favorites table
    db.exec(`
        CREATE TABLE IF NOT EXISTS user_favorites (
            user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
            data TEXT NOT NULL DEFAULT '{}',
            updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        )
    `)
}

// Typed query helpers
export interface DbUser {
    id: number
    username: string
    password_hash: string
    display_name: string
    role: 'admin' | 'user'
    is_active: number
    created_at: string
}

export function getUserByUsername(username: string): DbUser | undefined {
    const db = getDb()
    return db.prepare('SELECT * FROM users WHERE username = ?').get(username) as DbUser | undefined
}

export function getUserById(id: number): DbUser | undefined {
    const db = getDb()
    return db.prepare('SELECT * FROM users WHERE id = ?').get(id) as DbUser | undefined
}

export function getAllUsers(): DbUser[] {
    const db = getDb()
    return db.prepare('SELECT * FROM users ORDER BY created_at DESC').all() as DbUser[]
}

export function createUser(
    username: string,
    passwordHash: string,
    displayName: string,
    role: 'admin' | 'user' = 'user'
): DbUser {
    const db = getDb()
    const result = db.prepare(
        'INSERT INTO users (username, password_hash, display_name, role) VALUES (?, ?, ?, ?)'
    ).run(username, passwordHash, displayName, role)

    return getUserById(result.lastInsertRowid as number)!
}

export function setUserActive(id: number, isActive: boolean): void {
    const db = getDb()
    db.prepare('UPDATE users SET is_active = ? WHERE id = ?').run(isActive ? 1 : 0, id)
}

export function getUserProgress(userId: number): string {
    const db = getDb()
    const row = db.prepare('SELECT data FROM user_progress WHERE user_id = ?').get(userId) as { data: string } | undefined
    return row?.data ?? '{}'
}

export function setUserProgress(userId: number, data: string): void {
    const db = getDb()
    db.prepare(`
        INSERT INTO user_progress (user_id, data, updated_at)
        VALUES (?, ?, datetime('now'))
        ON CONFLICT(user_id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at
    `).run(userId, data)
}

export function getUserFavorites(userId: number): string {
    const db = getDb()
    const row = db.prepare('SELECT data FROM user_favorites WHERE user_id = ?').get(userId) as { data: string } | undefined
    return row?.data ?? '{}'
}

export function setUserFavorites(userId: number, data: string): void {
    const db = getDb()
    db.prepare(`
        INSERT INTO user_favorites (user_id, data, updated_at)
        VALUES (?, ?, datetime('now'))
        ON CONFLICT(user_id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at
    `).run(userId, data)
}
