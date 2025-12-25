'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

type RiskLevel = 'low' | 'medium' | 'high';

interface ThemeContextType {
    riskLevel: RiskLevel;
    setRiskLevel: (level: RiskLevel) => void;
    accentColor: string;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const riskColors = {
    low: 'hsl(142, 76%, 36%)', // Green
    medium: 'hsl(38, 92%, 50%)', // Amber
    high: 'hsl(0, 84%, 60%)', // Red
};

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [riskLevel, setRiskLevel] = useState<RiskLevel>('low');

    const accentColor = riskColors[riskLevel];

    return (
        <ThemeContext.Provider value={{ riskLevel, setRiskLevel, accentColor }}>
            <div
                style={{
                    '--risk-accent': accentColor,
                    '--risk-accent-light': `${accentColor}20`,
                } as React.CSSProperties}
            >
                {children}
            </div>
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
}
