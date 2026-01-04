import { useEffect } from 'react'
import { Settings, X } from 'lucide-react'
import { useSubtitleSettings, type SubtitleSettings } from '@/hooks/use-subtitle-settings'
import { useI18n } from '@/contexts/i18n-context'

interface SubtitleSettingsPanelProps {
    isOpen: boolean
    onClose: () => void
}

export function SubtitleSettingsPanel({ isOpen, onClose }: SubtitleSettingsPanelProps) {
    const { t } = useI18n()
    const { settings, updateSettings, resetSettings } = useSubtitleSettings()

    // Handle ESC key to close panel
    useEffect(() => {
        if (!isOpen) return

        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose()
            }
        }

        window.addEventListener('keydown', handleEscape)
        return () => window.removeEventListener('keydown', handleEscape)
    }, [isOpen, onClose])

    if (!isOpen) return null

    return (
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/50 z-40"
                onClick={onClose}
            />

            {/* Panel */}
            <div className="fixed right-0 top-0 bottom-0 w-full sm:w-96 bg-background border-l border-border z-50 overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-border">
                    <div className="flex items-center gap-2">
                        <Settings className="w-5 h-5" />
                        <h2 className="font-semibold">{t('subtitleSettings.title')}</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-1 hover:bg-muted rounded-md transition-colors touch-target"
                        aria-label="Close settings"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Settings Content */}
                <div className="p-6 space-y-6">
                    {/* Font Size */}
                    <div className="space-y-3">
                        <label className="block text-sm font-medium">
                            {t('subtitleSettings.fontSize')}: {settings.fontSize}px
                        </label>
                        <input
                            type="range"
                            min="12"
                            max="24"
                            step="1"
                            value={settings.fontSize}
                            onChange={(e) => updateSettings({ fontSize: parseInt(e.target.value) })}
                            aria-label={t('subtitleSettings.fontSize')}
                            aria-valuemin={12}
                            aria-valuemax={24}
                            aria-valuenow={settings.fontSize}
                            aria-valuetext={`${settings.fontSize} pixels`}
                            className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer touch-manipulation
                                [&::-webkit-slider-thumb]:appearance-none
                                [&::-webkit-slider-thumb]:w-4
                                [&::-webkit-slider-thumb]:h-4
                                [&::-webkit-slider-thumb]:rounded-full
                                [&::-webkit-slider-thumb]:bg-primary
                                [&::-webkit-slider-thumb]:cursor-pointer
                                [&::-moz-range-thumb]:w-4
                                [&::-moz-range-thumb]:h-4
                                [&::-moz-range-thumb]:rounded-full
                                [&::-moz-range-thumb]:bg-primary
                                [&::-moz-range-thumb]:border-0
                                [&::-moz-range-thumb]:cursor-pointer"
                        />
                        <div className="flex justify-between text-xs text-muted-foreground">
                            <span>12px</span>
                            <span>24px</span>
                        </div>
                    </div>

                    {/* Font Family */}
                    <div className="space-y-3">
                        <label className="block text-sm font-medium">
                            {t('subtitleSettings.fontFamily')}
                        </label>
                        <select
                            value={settings.fontFamily}
                            onChange={(e) => updateSettings({ fontFamily: e.target.value as SubtitleSettings['fontFamily'] })}
                            className="w-full px-3 py-2 bg-muted border border-border rounded-md touch-manipulation
                                focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
                        >
                            <option value="default">{t('subtitleSettings.fontFamilyOptions.default')}</option>
                            <option value="serif">{t('subtitleSettings.fontFamilyOptions.serif')}</option>
                            <option value="sans-serif">{t('subtitleSettings.fontFamilyOptions.sansSerif')}</option>
                            <option value="monospace">{t('subtitleSettings.fontFamilyOptions.monospace')}</option>
                        </select>
                    </div>

                    {/* Subtitle Position */}
                    <div className="space-y-3">
                        <label className="block text-sm font-medium">
                            {t('subtitleSettings.position')}
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                            {(['top', 'center', 'bottom'] as const).map((position) => (
                                <button
                                    key={position}
                                    onClick={() => updateSettings({ position })}
                                    className={`
                                        px-4 py-2 rounded-md text-sm font-medium transition-colors touch-target
                                        ${settings.position === position
                                            ? 'bg-primary text-primary-foreground'
                                            : 'bg-muted hover:bg-muted/80'
                                        }
                                    `}
                                >
                                    {t(`subtitleSettings.positionOptions.${position}`)}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Preview */}
                    <div className="space-y-3">
                        <label className="block text-sm font-medium">
                            {t('subtitleSettings.preview')}
                        </label>
                        <div className="p-4 bg-black rounded-lg relative min-h-[100px] flex items-center justify-center">
                            <p
                                style={{
                                    fontSize: `${settings.fontSize}px`,
                                    fontFamily: settings.fontFamily === 'default' ? 'inherit' : settings.fontFamily,
                                }}
                                className="text-white text-center max-w-xs"
                            >
                                {t('subtitleSettings.previewText')}
                            </p>
                        </div>
                    </div>

                    {/* Info Message */}
                    <div className="rounded-lg bg-blue-500/10 border border-blue-500/20 p-3">
                        <p className="text-xs text-blue-600 dark:text-blue-400 text-center">
                            {t('subtitleSettings.refreshMessage')}
                        </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="grid grid-cols-2 gap-3">
                        <button
                            onClick={resetSettings}
                            className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground
                                border border-border rounded-md transition-colors touch-target"
                        >
                            {t('subtitleSettings.resetToDefaults')}
                        </button>
                        <button
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground
                                rounded-md transition-colors hover:bg-primary/90 touch-target"
                        >
                            {t('subtitleSettings.saveAndClose')}
                        </button>
                    </div>
                </div>
            </div>
        </>
    )
}
