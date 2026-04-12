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

    // User preferences table (theme, onboarding choices)
    db.exec(`
        CREATE TABLE IF NOT EXISTS user_preferences (
            user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
            theme TEXT NOT NULL DEFAULT 'light',
            difficulty TEXT NOT NULL DEFAULT 'intermediate',
            daily_goal INTEGER NOT NULL DEFAULT 30,
            interested_categories TEXT NOT NULL DEFAULT '[]',
            onboarding_completed INTEGER NOT NULL DEFAULT 0,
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

export interface DbUserPreferences {
    user_id: number
    theme: string
    difficulty: string
    daily_goal: number
    interested_categories: string
    onboarding_completed: number
    updated_at: string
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

export function getUserPreferences(userId: number): DbUserPreferences | null {
    const db = getDb()
    return db.prepare('SELECT * FROM user_preferences WHERE user_id = ?').get(userId) as DbUserPreferences | null
}

export function setUserPreferences(userId: number, prefs: Partial<Omit<DbUserPreferences, 'user_id' | 'updated_at'>>): void {
    const db = getDb()
    const existing = getUserPreferences(userId)

    if (!existing) {
        db.prepare(`
            INSERT INTO user_preferences (user_id, theme, difficulty, daily_goal, interested_categories, onboarding_completed, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
        `).run(
            userId,
            prefs.theme ?? 'light',
            prefs.difficulty ?? 'intermediate',
            prefs.daily_goal ?? 30,
            prefs.interested_categories ?? '[]',
            prefs.onboarding_completed ?? 0
        )
    } else {
        const updates: string[] = []
        const values: (string | number)[] = []

        if (prefs.theme !== undefined) { updates.push('theme = ?'); values.push(prefs.theme) }
        if (prefs.difficulty !== undefined) { updates.push('difficulty = ?'); values.push(prefs.difficulty) }
        if (prefs.daily_goal !== undefined) { updates.push('daily_goal = ?'); values.push(prefs.daily_goal) }
        if (prefs.interested_categories !== undefined) { updates.push('interested_categories = ?'); values.push(prefs.interested_categories) }
        if (prefs.onboarding_completed !== undefined) { updates.push('onboarding_completed = ?'); values.push(prefs.onboarding_completed) }

        if (updates.length > 0) {
            updates.push("updated_at = datetime('now')")
            values.push(userId)
            db.prepare(`UPDATE user_preferences SET ${updates.join(', ')} WHERE user_id = ?`).run(...values)
        }
    }
}

