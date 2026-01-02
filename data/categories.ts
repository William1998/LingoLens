import type { Category, CategoryInfo } from '@/types/video'

export const CATEGORIES: CategoryInfo[] = [
    {
        id: 'technology',
        nameEn: 'Technology',
        nameZh: '科技',
        color: '#3B82F6', // blue
        emoji: '💻'
    },
    {
        id: 'business',
        nameEn: 'Business',
        nameZh: '商业',
        color: '#8B5CF6', // purple
        emoji: '💼'
    },
    {
        id: 'culture',
        nameEn: 'Culture',
        nameZh: '文化',
        color: '#EC4899', // pink
        emoji: '🎭'
    },
    {
        id: 'food',
        nameEn: 'Food & Culinary',
        nameZh: '美食与烹饪',
        color: '#F59E0B', // orange
        emoji: '🍳'
    },
    {
        id: 'education',
        nameEn: 'Education',
        nameZh: '教育',
        color: '#10B981', // green
        emoji: '📚'
    },
    {
        id: 'travel',
        nameEn: 'Travel',
        nameZh: '旅游与探险',
        color: '#06B6D4', // cyan
        emoji: '✈️'
    },
    {
        id: 'art',
        nameEn: 'Art & Design',
        nameZh: '艺术与设计',
        color: '#F43F5E', // rose
        emoji: '🎨'
    },
    {
        id: 'wellness',
        nameEn: 'Wellness',
        nameZh: '健康',
        color: '#84CC16', // lime
        emoji: '🧘'
    },
    {
        id: 'engineering',
        nameEn: 'Engineering',
        nameZh: '工程',
        color: '#6366F1', // indigo
        emoji: '⚙️'
    },
    {
        id: 'nature',
        nameEn: 'Nature',
        nameZh: '自然',
        color: '#059669', // emerald
        emoji: '🌿'
    }
]

export function getCategoryInfo(category: Category): CategoryInfo {
    return CATEGORIES.find(c => c.id === category) || CATEGORIES[0]
}

export function getCategoryColor(category: Category): string {
    return getCategoryInfo(category).color
}
