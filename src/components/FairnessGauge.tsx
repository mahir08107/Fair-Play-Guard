'use client';

import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

interface FairnessGaugeProps {
    score: number;
    riskLevel: 'low' | 'medium' | 'high';
}

export function FairnessGauge({ score, riskLevel }: FairnessGaugeProps) {
    const data = [
        { name: 'Score', value: score },
        { name: 'Remaining', value: 100 - score },
    ];

    const colors = {
        low: ['#22c55e', '#22c55e20'],
        medium: ['#f59e0b', '#f59e0b20'],
        high: ['#ef4444', '#ef444420'],
    };

    const labels = {
        low: 'LOW RISK',
        medium: 'MEDIUM RISK',
        high: 'HIGH RISK',
    };

    const gradientIds = {
        low: 'greenGradient',
        medium: 'amberGradient',
        high: 'redGradient',
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, type: 'spring' }}
            className="relative w-64 h-64 mx-auto"
        >
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <defs>
                        <linearGradient id="greenGradient" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="#22c55e" />
                            <stop offset="100%" stopColor="#16a34a" />
                        </linearGradient>
                        <linearGradient id="amberGradient" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="#f59e0b" />
                            <stop offset="100%" stopColor="#d97706" />
                        </linearGradient>
                        <linearGradient id="redGradient" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="#ef4444" />
                            <stop offset="100%" stopColor="#dc2626" />
                        </linearGradient>
                    </defs>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        innerRadius={70}
                        outerRadius={100}
                        startAngle={180}
                        endAngle={-180}
                        paddingAngle={2}
                        dataKey="value"
                        strokeWidth={0}
                    >
                        <Cell fill={`url(#${gradientIds[riskLevel]})`} />
                        <Cell fill={colors[riskLevel][1]} />
                    </Pie>
                </PieChart>
            </ResponsiveContainer>

            {/* Center content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3, duration: 0.4 }}
                    className="text-center"
                >
                    <motion.span
                        key={score}
                        initial={{ scale: 0.5 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', stiffness: 200 }}
                        className="text-5xl font-bold bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent"
                    >
                        {score}
                    </motion.span>
                    <p className="text-sm text-muted-foreground font-medium mt-1">
                        Fairness Score
                    </p>
                </motion.div>
            </div>

            {/* Risk label */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.4 }}
                className="absolute -bottom-2 left-1/2 -translate-x-1/2"
            >
                <span
                    className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-wider ${riskLevel === 'low'
                            ? 'bg-green-500/20 text-green-600 dark:text-green-400'
                            : riskLevel === 'medium'
                                ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400'
                                : 'bg-red-500/20 text-red-600 dark:text-red-400 animate-pulse'
                        }`}
                >
                    {labels[riskLevel]}
                </span>
            </motion.div>
        </motion.div>
    );
}
