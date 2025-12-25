'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, ArrowLeft, Download, FileText, Calendar, AlertTriangle } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { FairnessGauge } from '@/components/FairnessGauge';
import { StingCard } from '@/components/StingCard';
import { SkeletonAnalysis } from '@/components/SkeletonLoader';
import { ThemeProvider, useTheme } from '@/components/ThemeProvider';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { exportToPDF } from '@/lib/pdf-export';
import { Audit } from '@/types';
import { doc, getDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/lib/firebase';

function AuditContent({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = use(params);
    const router = useRouter();
    const { user, loading: authLoading } = useAuth();
    const { setRiskLevel } = useTheme();

    const [audit, setAudit] = useState<Audit | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchAudit = async () => {
            if (authLoading) return;

            if (!user) {
                router.push('/login');
                return;
            }

            if (!isFirebaseConfigured || !db) {
                setError('Firebase is not configured');
                setLoading(false);
                return;
            }

            try {
                const auditDoc = await getDoc(doc(db, 'audits', resolvedParams.id));


                if (!auditDoc.exists()) {
                    setError('Audit not found');
                    setLoading(false);
                    return;
                }

                const data = auditDoc.data();

                if (data.userId !== user.uid) {
                    setError('You do not have permission to view this audit');
                    setLoading(false);
                    return;
                }

                const auditData: Audit = {
                    id: auditDoc.id,
                    userId: data.userId,
                    fileName: data.fileName,
                    contractText: data.contractText,
                    analysis: {
                        issues: data.analysis.issues,
                        fairnessScore: data.analysis.fairnessScore,
                        riskLevel: data.analysis.riskLevel,
                        analyzedAt: data.analysis.analyzedAt?.toDate() || new Date(),
                    },
                    createdAt: data.createdAt?.toDate() || new Date(),
                };

                setAudit(auditData);
                setRiskLevel(auditData.analysis.riskLevel);
            } catch (err) {
                console.error('Error fetching audit:', err);
                setError('Failed to load audit');
            } finally {
                setLoading(false);
            }
        };

        fetchAudit();
    }, [resolvedParams.id, user, authLoading, router, setRiskLevel]);

    const handleExport = () => {
        if (audit) {
            exportToPDF(audit.fileName, audit.analysis);
        }
    };

    const formatDate = (date: Date) => {
        return new Intl.DateTimeFormat('en-US', {
            dateStyle: 'long',
            timeStyle: 'short',
        }).format(date);
    };

    if (loading || authLoading) {
        return (
            <div className="min-h-screen bg-background">
                <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg border-b border-border">
                    <div className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
                        <Link href="/" className="flex items-center gap-2">
                            <Shield className="h-6 w-6 text-primary" />
                            <span className="text-lg font-bold">Fair-Play Guard</span>
                        </Link>
                    </div>
                </header>
                <main className="p-6 max-w-7xl mx-auto">
                    <SkeletonAnalysis />
                </main>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <Card className="max-w-md">
                    <CardContent className="pt-6 text-center">
                        <AlertTriangle className="h-12 w-12 text-destructive mx-auto mb-4" />
                        <h2 className="text-xl font-semibold mb-2">Error</h2>
                        <p className="text-muted-foreground mb-4">{error}</p>
                        <Link href="/dashboard">
                            <Button>Back to Dashboard</Button>
                        </Link>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (!audit) {
        return null;
    }

    const highRiskCount = audit.analysis.issues.filter(i => i.severity === 'high').length;
    const mediumRiskCount = audit.analysis.issues.filter(i => i.severity === 'medium').length;

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg border-b border-border">
                <div className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
                    <div className="flex items-center gap-4">
                        <Link href="/dashboard">
                            <Button variant="ghost" size="icon">
                                <ArrowLeft className="h-5 w-5" />
                            </Button>
                        </Link>
                        <div className="flex items-center gap-2">
                            <Shield className="h-6 w-6 text-primary" />
                            <span className="text-lg font-bold hidden sm:inline">Fair-Play Guard</span>
                        </div>
                    </div>

                    <Button onClick={handleExport} variant="outline">
                        <Download className="h-4 w-4 mr-2" />
                        Export Report
                    </Button>
                </div>
            </header>

            {/* Main Content */}
            <main className="p-6 max-w-7xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-8"
                >
                    {/* Document Info */}
                    <Card>
                        <CardContent className="py-6">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                                        <FileText className="h-6 w-6 text-primary" />
                                    </div>
                                    <div>
                                        <h1 className="text-xl font-semibold">{audit.fileName}</h1>
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                                            <Calendar className="h-4 w-4" />
                                            <span>Analyzed on {formatDate(audit.createdAt)}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <Badge
                                        variant="outline"
                                        className={
                                            audit.analysis.riskLevel === 'high'
                                                ? 'border-red-500 text-red-500'
                                                : audit.analysis.riskLevel === 'medium'
                                                    ? 'border-amber-500 text-amber-500'
                                                    : 'border-green-500 text-green-500'
                                        }
                                    >
                                        {audit.analysis.riskLevel.toUpperCase()} RISK
                                    </Badge>
                                    {highRiskCount > 0 && (
                                        <Badge variant="destructive">
                                            {highRiskCount} High Severity
                                        </Badge>
                                    )}
                                    {mediumRiskCount > 0 && (
                                        <Badge className="bg-amber-500/20 text-amber-700 dark:text-amber-300 hover:bg-amber-500/30">
                                            {mediumRiskCount} Medium
                                        </Badge>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Split Screen Layout */}
                    <div className="grid lg:grid-cols-2 gap-6">
                        {/* Left: Contract Text */}
                        <Card className="lg:row-span-2">
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <FileText className="h-5 w-5" />
                                    Contract Text
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <ScrollArea className="h-[600px] rounded-lg border bg-muted/30 p-4">
                                    <pre className="whitespace-pre-wrap text-sm font-mono leading-relaxed">
                                        {audit.contractText}
                                    </pre>
                                </ScrollArea>
                            </CardContent>
                        </Card>

                        {/* Right: Score and Issues */}
                        <div className="space-y-6">
                            {/* Fairness Score */}
                            <Card>
                                <CardContent className="pt-6">
                                    <FairnessGauge
                                        score={audit.analysis.fairnessScore}
                                        riskLevel={audit.analysis.riskLevel}
                                    />
                                    <div className="mt-6 text-center space-y-2">
                                        <p className="text-sm text-muted-foreground">
                                            {audit.analysis.issues.length} issue{audit.analysis.issues.length !== 1 ? 's' : ''} detected
                                        </p>
                                        <div className="flex items-center justify-center gap-4 text-xs">
                                            <span className="flex items-center gap-1">
                                                <span className="w-2 h-2 rounded-full bg-red-500" />
                                                High: {highRiskCount}
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <span className="w-2 h-2 rounded-full bg-amber-500" />
                                                Medium: {mediumRiskCount}
                                            </span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <Separator />

                            {/* Sting Cards */}
                            <div>
                                <h3 className="text-lg font-semibold mb-4">
                                    Detected Contradictions
                                </h3>
                                <ScrollArea className="h-[350px] pr-4">
                                    <AnimatePresence>
                                        {audit.analysis.issues.length === 0 ? (
                                            <motion.div
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                className="text-center py-8"
                                            >
                                                <div className="w-16 h-16 mx-auto rounded-full bg-green-500/10 flex items-center justify-center mb-4">
                                                    <Shield className="h-8 w-8 text-green-500" />
                                                </div>
                                                <p className="font-medium text-green-600">
                                                    No contradictions found!
                                                </p>
                                                <p className="text-sm text-muted-foreground mt-1">
                                                    This contract appears to be fair and transparent.
                                                </p>
                                            </motion.div>
                                        ) : (
                                            <div className="space-y-4">
                                                {audit.analysis.issues.map((issue, index) => (
                                                    <StingCard key={index} issue={issue} index={index} />
                                                ))}
                                            </div>
                                        )}
                                    </AnimatePresence>
                                </ScrollArea>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </main>
        </div>
    );
}

export default function AuditPage({ params }: { params: Promise<{ id: string }> }) {
    return (
        <AuthProvider>
            <ThemeProvider>
                <AuditContent params={params} />
            </ThemeProvider>
        </AuthProvider>
    );
}
