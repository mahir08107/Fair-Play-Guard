'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Zap, Download, FileText, LogOut, User, Sparkles, CheckCircle2, AlertTriangle, ArrowRight, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { PDFUploader } from '@/components/PDFUploader';
import { Sidebar } from '@/components/Sidebar';
import { FairnessGauge } from '@/components/FairnessGauge';
import { StingCard } from '@/components/StingCard';
import { SkeletonAnalysis } from '@/components/SkeletonLoader';
import { NegotiationModal } from '@/components/NegotiationModal';
import { ThemeProvider, useTheme } from '@/components/ThemeProvider';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { SAMPLE_GYM_CONTRACT, DEMO_FILE_NAME } from '@/lib/sample-contract';
import { exportToPDF } from '@/lib/pdf-export';
import { AnalysisResult, Audit } from '@/types';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/lib/firebase';


function DashboardContent() {
    const searchParams = useSearchParams();
    const { user, logout } = useAuth();
    const { setRiskLevel } = useTheme();

    const [contractText, setContractText] = useState<string>('');
    const [fileName, setFileName] = useState<string>('');
    const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
    const [analysisError, setAnalysisError] = useState<string | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [selectedAudit, setSelectedAudit] = useState<Audit | null>(null);
    const [isNegotiationOpen, setIsNegotiationOpen] = useState(false);

    // Check for demo mode
    useEffect(() => {
        const isDemo = searchParams.get('demo') === 'true';
        if (isDemo && !contractText) {
            loadDemo();
        }
    }, [searchParams, contractText]);

    // Update theme based on risk level
    useEffect(() => {
        if (analysis) {
            setRiskLevel(analysis.riskLevel);
        }
    }, [analysis, setRiskLevel]);

    const loadDemo = () => {
        setContractText(SAMPLE_GYM_CONTRACT);
        setFileName(DEMO_FILE_NAME);
        setSelectedAudit(null);
        setAnalysis(null);
        setAnalysisError(null);
    };

    const handleTextExtracted = (text: string, name: string) => {
        setContractText(text);
        setFileName(name);
        setSelectedAudit(null);
        setAnalysis(null);
        setAnalysisError(null);
    };

    const handleSelectAudit = (audit: Audit) => {
        setSelectedAudit(audit);
        setContractText(audit.contractText);
        setFileName(audit.fileName);
        setAnalysis(audit.analysis);
        setRiskLevel(audit.analysis.riskLevel);
        setAnalysisError(null);
    };

    const analyzeContract = async () => {
        if (!contractText.trim()) return;

        setIsAnalyzing(true);
        setAnalysis(null);
        setAnalysisError(null);

        try {
            const response = await fetch('/api/analyze-contract', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contractText }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Analysis failed');
            }

            const analysisResult: AnalysisResult = {
                issues: result.issues,
                fairnessScore: result.fairnessScore,
                riskLevel: result.riskLevel,
                analyzedAt: new Date(result.analyzedAt),
            };

            setAnalysis(analysisResult);
            setRiskLevel(analysisResult.riskLevel);
            setIsAnalyzing(false); // Stop loading immediately to show results

            // Save to Firebase in background (don't await blocking UI)
            if (user && isFirebaseConfigured && db) {
                addDoc(collection(db, 'audits'), {
                    userId: user.uid,
                    fileName,
                    contractText,
                    analysis: {
                        ...analysisResult,
                        analyzedAt: serverTimestamp(),
                    },
                    createdAt: serverTimestamp(),
                }).catch(err => console.error('Error saving to Firebase:', err));
            }

        } catch (error) {
            console.error('Analysis error:', error);
            setAnalysisError(error instanceof Error ? error.message : 'Analysis failed');
            setIsAnalyzing(false);
        }
    };

    const handleExport = () => {
        if (analysis) {
            exportToPDF(fileName, analysis);
        }
    };

    return (
        <div className="flex min-h-screen bg-background text-foreground bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background">
            {/* Sidebar */}
            <Sidebar
                onSelectAudit={handleSelectAudit}
                selectedAuditId={selectedAudit?.id}
            />

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-h-0 overflow-hidden relative">
                {/* Background Decor */}
                <div className="absolute top-0 left-0 w-full h-96 bg-primary/5 blur-3xl rounded-full translate-y-[-50%] pointer-events-none" />

                {/* Header */}
                <header className="sticky top-0 z-40 h-16 border-b border-border/40 bg-background/50 backdrop-blur-md">
                    <div className="flex items-center justify-between h-full px-6">
                        <div className="flex items-center gap-4">
                            <Link href="/" className="md:hidden">
                                <Shield className="h-6 w-6 text-primary" />
                            </Link>
                            <Link href="/" className="hidden md:flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mr-2">
                                <ArrowLeft className="h-4 w-4" />
                                <span className="text-sm font-medium">Home</span>
                            </Link>
                            <div className="h-4 w-[1px] bg-border/50 hidden md:block" />
                            <h1 className="text-lg font-medium tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/60">
                                {analysis ? 'Fair-Play Audit' : 'Dashboard'}
                            </h1>
                        </div>

                        <div className="flex items-center gap-4">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={loadDemo}
                                className="hidden sm:flex border-primary/20 hover:bg-primary/10 hover:text-primary transition-colors"
                            >
                                <Zap className="h-3.5 w-3.5 mr-2 text-amber-500" />
                                Demo Mode
                            </Button>

                            {user ? (
                                <div className="flex items-center gap-3 pl-4 border-l border-border/40">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary/20 to-secondary/20 flex items-center justify-center ring-1 ring-border/50">
                                            <User className="h-4 w-4 text-primary" />
                                        </div>
                                        <span className="text-sm font-medium hidden md:inline opacity-80">
                                            {user.displayName || 'User'}
                                        </span>
                                    </div>
                                    <Button variant="ghost" size="icon" onClick={logout} className="opacity-70 hover:opacity-100 hover:text-destructive transition-all">
                                        <LogOut className="h-4 w-4" />
                                    </Button>
                                </div>
                            ) : (
                                <Link href="/login">
                                    <Button size="sm" className="shadow-lg shadow-primary/20">Sign In</Button>
                                </Link>
                            )}
                        </div>
                    </div>
                </header>

                {/* Scrollable Main Area */}
                <ScrollArea className="flex-1">
                    <main className="p-6 md:p-8 max-w-7xl mx-auto w-full relative z-10">
                        {/* Empty State / Upload Mode */}
                        {!contractText && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5 }}
                                className="space-y-12 py-8"
                            >
                                <div className="text-center space-y-4 max-w-2xl mx-auto">
                                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium border border-primary/20 mb-2">
                                        <Sparkles className="h-3 w-3" />
                                        Fair-Play Guard AI
                                    </div>
                                    <h1 className="text-4xl md:text-5xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/40 pb-2">
                                        Detect Predatory Clauses Instantly
                                    </h1>
                                    <p className="text-lg text-muted-foreground leading-relaxed">
                                        Upload your contract and let our elite AI auditor find the "hooks" and "stings" hidden in the fine print.
                                    </p>
                                </div>

                                <div className="grid md:grid-cols-2 gap-8 items-start max-w-5xl mx-auto">
                                    <motion.div
                                        whileHover={{ scale: 1.02 }}
                                        transition={{ type: "spring", stiffness: 300 }}
                                        className="h-full"
                                    >
                                        <Card className="h-full border-dashed border-2 border-primary/20 bg-background/50 backdrop-blur-sm overflow-hidden relative group">
                                            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                            <CardContent className="p-0 h-full min-h-[400px] flex flex-col items-center justify-center relative z-10">
                                                <PDFUploader
                                                    onTextExtracted={handleTextExtracted}
                                                    isLoading={isAnalyzing}
                                                />
                                            </CardContent>
                                        </Card>
                                    </motion.div>

                                    <div className="space-y-6">
                                        <div className="space-y-4">
                                            <h3 className="text-xl font-semibold flex items-center gap-2">
                                                <Shield className="h-5 w-5 text-primary" />
                                                What we detect
                                            </h3>
                                            <div className="grid gap-4">
                                                {[
                                                    { title: "Hidden Fees", desc: "Unexpected costs buried in terms", icon: AlertTriangle, color: "text-amber-500" },
                                                    { title: "Cancellation Traps", desc: "Difficult exit clauses", icon: LogOut, color: "text-red-500" },
                                                    { title: "Liability Waivers", desc: "Unfair rights surrender", icon: FileText, color: "text-blue-500" }
                                                ].map((item, i) => (
                                                    <motion.div
                                                        key={i}
                                                        initial={{ opacity: 0, x: 20 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        transition={{ delay: 0.2 + (i * 0.1) }}
                                                        className="p-4 rounded-xl bg-card/40 border border-border/50 backdrop-blur-sm hover:bg-card/60 transition-colors flex gap-4 items-start"
                                                    >
                                                        <div className={`p-2 rounded-lg bg-background shadow-sm border border-border/50 ${item.color}`}>
                                                            <item.icon className="h-5 w-5" />
                                                        </div>
                                                        <div>
                                                            <h4 className="font-medium">{item.title}</h4>
                                                            <p className="text-sm text-muted-foreground">{item.desc}</p>
                                                        </div>
                                                    </motion.div>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-transparent border border-primary/10">
                                            <div className="flex items-center gap-4 mb-4">
                                                <Zap className="h-6 w-6 text-yellow-500 block" />
                                                <h3 className="font-semibold text-lg">Try it out</h3>
                                            </div>
                                            <p className="text-sm text-muted-foreground mb-4">
                                                Don't have a contract handy? Load our sample "Predatory Gym Contract" to see how it works.
                                            </p>
                                            <Button onClick={loadDemo} className="w-full shadow-lg shadow-primary/20 font-medium">
                                                Load Demo Contract <ArrowRight className="ml-2 h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {/* Analysis Mode */}
                        {contractText && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="space-y-6"
                            >
                                {/* Results Header / Actions */}
                                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-card/50 backdrop-blur-md p-4 rounded-xl border border-border/50 shadow-sm sticky top-0 z-20">
                                    <div className="flex items-center gap-4">
                                        <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center border border-primary/10">
                                            <FileText className="h-6 w-6 text-primary" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold truncate max-w-[200px] sm:max-w-md text-lg">
                                                {fileName}
                                            </h3>
                                            <p className="text-xs text-muted-foreground flex items-center gap-2">
                                                {contractText.length.toLocaleString()} chars
                                                <span className="w-1 h-1 rounded-full bg-border" />
                                                {new Date().toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 w-full sm:w-auto">
                                        {!analysis && !isAnalyzing && (
                                            <Button onClick={analyzeContract} className="w-full sm:w-auto shadow-lg shadow-primary/20" size="lg">
                                                <Sparkles className="h-4 w-4 mr-2" />
                                                Analyze Now
                                            </Button>
                                        )}
                                        {analysis && (
                                            <Button onClick={handleExport} variant="outline" className="border-primary/20 hover:bg-primary/5">
                                                <Download className="h-4 w-4 mr-2" />
                                                Export Report
                                            </Button>
                                        )}
                                        <Button variant="ghost" onClick={() => {
                                            setContractText('');
                                            setFileName('');
                                            setAnalysis(null);
                                        }}>New Scan</Button>
                                    </div>
                                </div>

                                {/* Error Display */}
                                <AnimatePresence>
                                    {analysisError && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            className="bg-destructive/10 border border-destructive/20 rounded-xl p-4 flex items-start gap-4 text-destructive overflow-hidden"
                                        >
                                            <div className="p-2 bg-destructive/10 rounded-full mt-0.5">
                                                <AlertTriangle className="h-5 w-5" />
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="font-semibold">Analysis Failed</h3>
                                                <p className="text-sm opacity-90">{analysisError}</p>
                                                <p className="text-xs mt-2 opacity-75">
                                                    Please try again later. Check API key configuration.
                                                </p>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="hover:bg-destructive/10 text-destructive"
                                                onClick={() => setAnalysisError(null)}
                                            >
                                                Dismiss
                                            </Button>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Loading View */}
                                {isAnalyzing && (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="py-20 text-center space-y-8"
                                    >
                                        <div className="relative inline-block">
                                            <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full" />
                                            <motion.div
                                                animate={{ rotate: 360 }}
                                                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                                                className="relative z-10"
                                            >
                                                <div className="w-24 h-24 rounded-full border-b-4 border-r-4 border-primary border-t-transparent border-l-transparent" />
                                            </motion.div>
                                            <div className="absolute inset-0 flex items-center justify-center z-10">
                                                <Sparkles className="h-8 w-8 text-primary animate-pulse" />
                                            </div>
                                        </div>
                                        <div>
                                            <h3 className="text-2xl font-semibold bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-500 animate-pulse">
                                                Analyzing Contract...
                                            </h3>
                                            <p className="text-muted-foreground mt-2 max-w-md mx-auto">
                                                Our AI is reading through the fine print to find contradictions.
                                            </p>
                                        </div>
                                        <div className="max-w-4xl mx-auto opacity-50">
                                            <SkeletonAnalysis />
                                        </div>
                                    </motion.div>
                                )}

                                {/* Analysis Results View */}
                                {analysis && !isAnalyzing && (
                                    <div className="grid lg:grid-cols-12 gap-6">
                                        {/* Contract Viewer */}
                                        <div className="lg:col-span-7 space-y-4">
                                            <Card className="h-[calc(100vh-14rem)] flex flex-col border-border/50 bg-card/40 backdrop-blur-sm overflow-hidden">
                                                <CardHeader className="py-4 border-b border-border/50 bg-muted/20">
                                                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                                                        <FileText className="h-4 w-4 text-primary" />
                                                        Document Viewer
                                                    </CardTitle>
                                                </CardHeader>
                                                <CardContent className="flex-1 p-0 overflow-hidden">
                                                    <ScrollArea className="h-full">
                                                        <div className="p-6">
                                                            <pre className="whitespace-pre-wrap text-sm font-mono leading-relaxed text-muted-foreground selection:bg-primary/20 selection:text-primary">
                                                                {contractText}
                                                            </pre>
                                                        </div>
                                                    </ScrollArea>
                                                </CardContent>
                                            </Card>
                                        </div>

                                        {/* Analysis Panel */}
                                        <div className="lg:col-span-5 space-y-6">
                                            <div className="space-y-6">
                                                {/* Executive Summary Card */}
                                                <Card className="border-border/50 bg-card/40 backdrop-blur-md shadow-lg shadow-black/5 overflow-hidden">
                                                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-purple-500" />
                                                    <CardHeader className="pb-2">
                                                        <CardTitle className="text-lg font-semibold flex items-center justify-between">
                                                            <span>Executive Summary</span>
                                                            <Badge variant={analysis.riskLevel === 'high' ? 'destructive' : analysis.riskLevel === 'medium' ? 'default' : 'outline'} className="capitalize">
                                                                {analysis.riskLevel} Risk
                                                            </Badge>
                                                        </CardTitle>
                                                    </CardHeader>
                                                    <CardContent className="space-y-6">
                                                        <div className="flex items-center justify-center py-4">
                                                            <FairnessGauge
                                                                score={analysis.fairnessScore}
                                                                riskLevel={analysis.riskLevel}
                                                            />
                                                        </div>

                                                        <div className="grid grid-cols-2 gap-4 text-center">
                                                            <div className="p-3 rounded-lg bg-background/50 border border-border/50">
                                                                <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Issues Found</p>
                                                                <p className="text-2xl font-bold mt-1 text-foreground">{analysis.issues.length}</p>
                                                            </div>
                                                            <div className="p-3 rounded-lg bg-background/50 border border-border/50">
                                                                <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Fairness Score</p>
                                                                <p className={`text-2xl font-bold mt-1 ${analysis.fairnessScore >= 70 ? 'text-green-500' : analysis.fairnessScore >= 40 ? 'text-amber-500' : 'text-destructive'}`}>
                                                                    {analysis.fairnessScore}/100
                                                                </p>
                                                            </div>
                                                        </div>

                                                        <div className="text-sm text-muted-foreground p-3 rounded-lg bg-primary/5 border border-primary/10">
                                                            <p className="font-medium text-primary mb-1">
                                                                {analysis.fairnessScore >= 80 ? 'Excellent' : analysis.fairnessScore >= 60 ? 'Fair' : 'Critical Attention Needed'}
                                                            </p>
                                                            {analysis.issues.length === 0
                                                                ? "No significant issues found. This contract appears to be balanced and fair."
                                                                : `Found ${analysis.issues.length} potential issues. Review the detailed findings below.`
                                                            }
                                                        </div>

                                                        {analysis.issues.length > 0 && (
                                                            <Button
                                                                className="w-full shadow-lg shadow-primary/20 bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90"
                                                                onClick={() => setIsNegotiationOpen(true)}
                                                            >
                                                                <Zap className="mr-2 h-4 w-4" />
                                                                Generate Negotiation Email
                                                            </Button>
                                                        )}
                                                    </CardContent>
                                                </Card>
                                            </div>

                                            <div className="space-y-4">
                                                <div className="flex items-center justify-between px-1">
                                                    <h3 className="font-semibold text-lg flex items-center gap-2">
                                                        <Shield className="h-4 w-4 text-primary" />
                                                        Risk Findings
                                                    </h3>
                                                </div>

                                                <ScrollArea className="h-[calc(100vh-32rem)] pr-4">
                                                    <div className="space-y-4 pb-4">
                                                        {analysis.issues.length === 0 ? (
                                                            <motion.div
                                                                initial={{ opacity: 0, scale: 0.9 }}
                                                                animate={{ opacity: 1, scale: 1 }}
                                                                className="text-center py-12 bg-green-500/5 rounded-2xl border border-green-500/10"
                                                            >
                                                                <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-4">
                                                                    <CheckCircle2 className="h-8 w-8 text-green-500" />
                                                                </div>
                                                                <h3 className="font-medium text-green-500">All Clear</h3>
                                                                <p className="text-sm text-muted-foreground mt-1">No major contradictions found.</p>
                                                            </motion.div>
                                                        ) : (
                                                            analysis.issues.map((issue, index) => (
                                                                <StingCard
                                                                    key={index}
                                                                    issue={issue}
                                                                    index={index}
                                                                />
                                                            ))
                                                        )}
                                                    </div>
                                                </ScrollArea>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        )}
                    </main>
                </ScrollArea>
            </div>
            {/* Negotiation Modal */}
            {contractText && analysis && (
                <NegotiationModal
                    isOpen={isNegotiationOpen}
                    onClose={() => setIsNegotiationOpen(false)}
                    contractText={contractText}
                    analysis={analysis}
                />
            )}
        </div>
    );
}

function DashboardWrapper() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center"><Sparkles className="h-8 w-8 text-primary animate-spin" /></div>}>
            <DashboardContent />
        </Suspense>
    );
}

export default function DashboardPage() {
    return (
        <AuthProvider>
            <ThemeProvider>
                <DashboardWrapper />
            </ThemeProvider>
        </AuthProvider>
    );
}
