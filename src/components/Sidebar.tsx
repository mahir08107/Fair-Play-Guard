'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { History, FileText, Trash2, ChevronLeft, ChevronRight, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Audit } from '@/types';
import { collection, query, where, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/lib/firebase';
import { useAuth } from '@/contexts/AuthContext';
import { SkeletonSidebar } from './SkeletonLoader';

interface SidebarProps {
    onSelectAudit: (audit: Audit) => void;
    selectedAuditId?: string;
}

export function Sidebar({ onSelectAudit, selectedAuditId }: SidebarProps) {
    const { user } = useAuth();
    const [audits, setAudits] = useState<Audit[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCollapsed, setIsCollapsed] = useState(false);

    useEffect(() => {
        if (!isFirebaseConfigured || !db || !user) {
            setAudits([]);
            setLoading(false);
            return;
        }

        const q = query(
            collection(db, 'audits'),
            where('userId', '==', user.uid),
            orderBy('createdAt', 'desc')
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const auditData = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
                createdAt: doc.data().createdAt?.toDate() || new Date(),
                analysis: {
                    ...doc.data().analysis,
                    analyzedAt: doc.data().analysis?.analyzedAt?.toDate() || new Date(),
                },
            })) as Audit[];
            setAudits(auditData);
            setLoading(false);
        }, (error) => {
            console.error('Error fetching audits:', error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user]);

    const handleDelete = async (e: React.MouseEvent, auditId: string) => {
        e.stopPropagation();
        if (!db) return;
        if (confirm('Are you sure you want to delete this audit?')) {
            await deleteDoc(doc(db, 'audits', auditId));
        }
    };

    const formatDate = (date: Date) => {
        return new Intl.DateTimeFormat('en-US', {
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: 'numeric',
        }).format(date);
    };

    const getRiskColor = (level: string) => {
        switch (level) {
            case 'high':
                return 'bg-destructive/20 text-destructive border-destructive/20';
            case 'medium':
                return 'bg-amber-500/20 text-amber-500 border-amber-500/20';
            default:
                return 'bg-green-500/20 text-green-500 border-green-500/20';
        }
    };

    return (
        <motion.aside
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className={`relative border-r border-border/40 bg-card/30 backdrop-blur-xl transition-all duration-300 flex flex-col z-30 ${isCollapsed ? 'w-16' : 'w-80'
                }`}
        >
            {/* Collapse toggle */}
            <Button
                variant="ghost"
                size="icon"
                className="absolute -right-3 top-6 z-40 h-6 w-6 rounded-full border border-border/50 bg-background shadow-md hover:bg-accent"
                onClick={() => setIsCollapsed(!isCollapsed)}
            >
                {isCollapsed ? (
                    <ChevronRight className="h-3 w-3" />
                ) : (
                    <ChevronLeft className="h-3 w-3" />
                )}
            </Button>

            {!isCollapsed ? (
                <>
                    {/* Header */}
                    <div className="p-6 border-b border-border/40">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
                                <History className="h-5 w-5 text-primary" />
                            </div>
                            <h2 className="font-semibold tracking-tight">Audit History</h2>
                        </div>
                    </div>

                    {/* Content */}
                    <ScrollArea className="flex-1">
                        {loading ? (
                            <SkeletonSidebar />
                        ) : !isFirebaseConfigured ? (
                            <div className="p-6 text-center text-sm text-muted-foreground">
                                <p className="mb-2">Firebase not configured</p>
                                <p className="text-xs opacity-70">Add your config to save history</p>
                            </div>
                        ) : !user ? (
                            <div className="p-6 text-center text-sm text-muted-foreground">
                                <p className="mb-2">Sign in to view history</p>
                                <Zap className="h-8 w-8 mx-auto text-primary/20 mt-4" />
                            </div>
                        ) : audits.length === 0 ? (
                            <div className="p-6 text-center text-sm text-muted-foreground">
                                <div className="border border-dashed border-border/50 rounded-lg p-6">
                                    <p>No audits yet</p>
                                    <p className="text-xs mt-1 opacity-70">Upload a contract to start</p>
                                </div>
                            </div>
                        ) : (
                            <div className="p-3 space-y-2">
                                {audits.map((audit, index) => (
                                    <motion.div
                                        key={audit.id}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                    >
                                        <div
                                            role="button"
                                            tabIndex={0}
                                            onClick={() => onSelectAudit(audit)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' || e.key === ' ') {
                                                    onSelectAudit(audit);
                                                }
                                            }}
                                            className={`w-full text-left p-3 rounded-xl transition-all duration-200 group border cursor-pointer hover:shadow-md ${selectedAuditId === audit.id
                                                ? 'bg-primary/10 border-primary/30 shadow-sm'
                                                : 'bg-card/20 border-transparent hover:bg-accent/50 hover:border-border/50'
                                                }`}
                                        >
                                            <div className="flex items-start gap-3">
                                                <div className={`mt-0.5 p-1.5 rounded-md ${selectedAuditId === audit.id ? 'bg-primary/20 text-primary' : 'bg-muted text-muted-foreground group-hover:bg-background group-hover:text-foreground transition-colors'}`}>
                                                    <FileText className="h-3.5 w-3.5" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className={`font-medium text-sm truncate ${selectedAuditId === audit.id ? 'text-foreground' : 'text-muted-foreground group-hover:text-foreground'}`}>
                                                        {audit.fileName}
                                                    </p>
                                                    <div className="flex items-center gap-2 mt-1.5">
                                                        <Badge
                                                            variant="outline"
                                                            className={`text-[10px] px-1.5 py-0 h-5 border ${getRiskColor(
                                                                audit.analysis.riskLevel
                                                            )}`}
                                                        >
                                                            {audit.analysis.fairnessScore}
                                                        </Badge>
                                                        <span className="text-[10px] text-muted-foreground/70">
                                                            {formatDate(audit.createdAt)}
                                                        </span>
                                                    </div>
                                                </div>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-6 w-6 -mr-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive/10 hover:text-destructive"
                                                    onClick={(e) => handleDelete(e, audit.id)}
                                                >
                                                    <Trash2 className="h-3 w-3" />
                                                </Button>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </ScrollArea>
                </>
            ) : (
                <div className="flex flex-col items-center py-6 gap-4">
                    <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
                        <History className="h-5 w-5 text-primary" />
                    </div>
                    {/* Collapsed state could show small indicators */}
                </div>
            )}
        </motion.aside>
    );
}
