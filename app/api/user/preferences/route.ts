import { NextRequest, NextResponse } from 'next/server'
import { getSession } from '@/lib/auth/session'
import { getUserPreferences, setUserPreferences } from '@/lib/db'

export async function GET() {
    const session = await getSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const prefs = getUserPreferences(session.userId)
    if (!prefs) {
        return NextResponse.json({
            theme: 'light',
            difficulty: 'intermediate',
            dailyGoal: 30,
            interestedCategories: [],
            onboardingCompleted: false,
        })
    }

    return NextResponse.json({
        theme: prefs.theme,
        difficulty: prefs.difficulty,
        dailyGoal: prefs.daily_goal,
        interestedCategories: JSON.parse(prefs.interested_categories),
        onboardingCompleted: !!prefs.onboarding_completed,
    })
}

export async function PUT(request: NextRequest) {
    const session = await getSession()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()

    const update: Record<string, string | number> = {}
    if (body.theme !== undefined) update.theme = body.theme
    if (body.difficulty !== undefined) update.difficulty = body.difficulty
    if (body.dailyGoal !== undefined) update.daily_goal = body.dailyGoal
    if (body.interestedCategories !== undefined) update.interested_categories = JSON.stringify(body.interestedCategories)
    if (body.onboardingCompleted !== undefined) update.onboarding_completed = body.onboardingCompleted ? 1 : 0

    setUserPreferences(session.userId, update)
    return NextResponse.json({ success: true })
}
