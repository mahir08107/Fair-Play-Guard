'use client';

import { motion } from 'framer-motion';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

export function SkeletonGauge() {
    return (
        <div className="relative w-64 h-64 mx-auto">
            <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0"
            >
                <svg className="w-full h-full" viewBox="0 0 100 100">
                    <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="8"
                        className="text-muted/30"
                    />
                    <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="8"
                        strokeDasharray="60 200"
                        className="text-muted"
                    />
                </svg>
            </motion.div>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <Skeleton className="h-12 w-16 mb-2" />
                <Skeleton className="h-4 w-24" />
            </div>
        </div>
    );
}

export function SkeletonStingCard() {
    return (
        <Card className="border-l-4 border-l-muted">
            <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Skeleton className="h-5 w-5 rounded-full" />
                        <Skeleton className="h-5 w-20" />
                    </div>
                    <Skeleton className="h-5 w-16" />
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="rounded-lg bg-muted/20 p-3">
                    <Skeleton className="h-3 w-16 mb-2" />
                    <Skeleton className="h-4 w-full" />
                </div>
                <div className="flex items-center justify-center gap-2">
                    <Skeleton className="h-4 w-4" />
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="h-4 w-4" />
                </div>
                <div className="rounded-lg bg-muted/20 p-3">
                    <Skeleton className="h-3 w-16 mb-2" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4 mt-1" />
                </div>
                <div className="pt-2 border-t border-border/50">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3 mt-1" />
                </div>
            </CardContent>
        </Card>
    );
}

export function SkeletonAnalysis() {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-8"
        >
            {/* Gauge skeleton */}
            <div className="flex justify-center py-8">
                <SkeletonGauge />
            </div>

            {/* Cards skeleton */}
            <div className="grid gap-4 md:grid-cols-2">
                {[1, 2, 3, 4].map((i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                    >
                        <SkeletonStingCard />
                    </motion.div>
                ))}
            </div>

            {/* Pulse animation overlay */}
            <motion.div
                className="fixed inset-0 pointer-events-none bg-gradient-to-b from-primary/5 to-transparent"
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 2, repeat: Infinity }}
            />
        </motion.div>
    );
}

export function SkeletonSidebar() {
    return (
        <div className="space-y-4 p-4">
            <Skeleton className="h-6 w-32" />
            {[1, 2, 3].map((i) => (
                <div key={i} className="space-y-2 p-3 rounded-lg bg-muted/10">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-3 w-24" />
                </div>
            ))}
        </div>
    );
}
