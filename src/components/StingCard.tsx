'use client';

import { motion } from 'framer-motion';
import { AlertTriangle, AlertCircle, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ContractIssue } from '@/types';

interface StingCardProps {
    issue: ContractIssue;
    index: number;
}

export function StingCard({ issue, index }: StingCardProps) {
    const isHigh = issue.severity === 'high';

    return (
        <motion.div
            initial={{ opacity: 0, x: 50, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{
                duration: 0.5,
                delay: index * 0.15,
                type: 'spring',
                stiffness: 100,
            }}
        >
            <Card
                className={`relative overflow-hidden border-l-4 transition-all duration-300 hover:shadow-lg hover:scale-[1.02] ${isHigh
                    ? 'border-l-red-500 bg-red-500/5 hover:bg-red-500/10'
                    : 'border-l-amber-500 bg-amber-500/5 hover:bg-amber-500/10'
                    }`}
            >
                {/* Animated gradient background */}
                <motion.div
                    className={`absolute inset-0 opacity-10 ${isHigh
                        ? 'bg-gradient-to-r from-red-500 to-transparent'
                        : 'bg-gradient-to-r from-amber-500 to-transparent'
                        }`}
                    initial={{ x: '-100%' }}
                    animate={{ x: '100%' }}
                    transition={{
                        duration: 2,
                        delay: index * 0.15,
                        ease: 'easeInOut',
                    }}
                />

                <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            {isHigh ? (
                                <AlertTriangle className="h-5 w-5 text-red-500" />
                            ) : (
                                <AlertCircle className="h-5 w-5 text-amber-500" />
                            )}
                            <Badge
                                variant={isHigh ? 'destructive' : 'secondary'}
                                className={!isHigh ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300' : ''}
                            >
                                {issue.topic}
                            </Badge>
                        </div>
                        <div className="flex items-center gap-1">
                            <span className="text-xs text-muted-foreground">Risk Score</span>
                            <Badge
                                variant="outline"
                                className={`font-mono ${issue.risk_score >= 7
                                    ? 'border-red-500 text-red-500'
                                    : issue.risk_score >= 4
                                        ? 'border-amber-500 text-amber-500'
                                        : 'border-green-500 text-green-500'
                                    }`}
                            >
                                {issue.risk_score}/10
                            </Badge>
                        </div>
                    </div>
                </CardHeader>

                <CardContent className="space-y-4">
                    {/* The Hook - The Promise */}
                    <div className="rounded-lg bg-green-500/10 p-3 border border-green-500/20">
                        <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-semibold text-green-600 dark:text-green-400 uppercase tracking-wide">
                                🎣 The Hook
                            </span>
                        </div>
                        <p className="text-sm font-medium text-green-700 dark:text-green-300">
                            &quot;{issue.promise}&quot;
                        </p>
                    </div>

                    {/* The Sting - The Contradiction */}
                    <div className="flex items-center justify-center">
                        <ChevronRight className={`h-5 w-5 ${isHigh ? 'text-red-500' : 'text-amber-500'}`} />
                        <span className="text-xs font-semibold text-muted-foreground mx-2">BUT WAIT...</span>
                        <ChevronRight className={`h-5 w-5 ${isHigh ? 'text-red-500' : 'text-amber-500'}`} />
                    </div>

                    <div className={`rounded-lg p-3 border ${isHigh
                        ? 'bg-red-500/10 border-red-500/20'
                        : 'bg-amber-500/10 border-amber-500/20'
                        }`}>
                        <div className="flex items-center gap-2 mb-1">
                            <span className={`text-xs font-semibold uppercase tracking-wide ${isHigh ? 'text-red-600 dark:text-red-400' : 'text-amber-600 dark:text-amber-400'
                                }`}>
                                🦂 The Sting
                            </span>
                        </div>
                        <p className={`text-sm font-medium ${isHigh ? 'text-red-700 dark:text-red-300' : 'text-amber-700 dark:text-amber-300'
                            }`}>
                            &quot;{issue.the_sting}&quot;
                        </p>
                    </div>

                    {/* Explanation */}
                    <div className="pt-2 border-t border-border/50">
                        <p className="text-sm text-muted-foreground leading-relaxed">
                            💡 <span className="font-medium">Why this matters:</span> {issue.explanation}
                        </p>
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    );
}
