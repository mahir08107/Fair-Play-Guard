'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Send, Copy, Check } from 'lucide-react';
import { AnalysisResult } from '@/types';

interface NegotiationModalProps {
    isOpen: boolean;
    onClose: () => void;
    contractText: string;
    analysis: AnalysisResult;
}

export function NegotiationModal({ isOpen, onClose, contractText, analysis }: NegotiationModalProps) {
    const [loading, setLoading] = useState(false);
    const [emailData, setEmailData] = useState<{ subject: string; body: string } | null>(null);
    const [copied, setCopied] = useState(false);

    const generateEmail = async () => {
        setLoading(true);
        try {
            const response = await fetch('/api/generate-negotiation', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contractText,
                    issues: analysis.issues
                })
            });

            if (!response.ok) throw new Error('Failed to generate');
            const data = await response.json();
            setEmailData(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleCopy = () => {
        if (!emailData) return;
        const fullText = `Subject: ${emailData.subject}\n\n${emailData.body}`;
        navigator.clipboard.writeText(fullText);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-2xl bg-card/95 backdrop-blur-xl border-primary/20">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-xl">
                        <Send className="h-5 w-5 text-primary" />
                        Negotiation Generator
                    </DialogTitle>
                    <DialogDescription>
                        Use AI to draft a firm, professional email challenging the unfair terms found in this contract.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    {!emailData ? (
                        <div className="text-center py-12 space-y-4">
                            <div className="p-4 rounded-full bg-primary/10 w-fit mx-auto mb-4">
                                <Send className="h-8 w-8 text-primary" />
                            </div>
                            <h3 className="font-semibold text-lg">Ready to Fight Back?</h3>
                            <p className="text-muted-foreground max-w-md mx-auto">
                                Our AI will assume the role of an expert negotiator and draft an email citing the {analysis.issues.length} issues found.
                            </p>
                            <Button
                                size="lg"
                                onClick={generateEmail}
                                disabled={loading}
                                className="mt-4 shadow-lg shadow-primary/25"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Drafting Strategy...
                                    </>
                                ) : (
                                    <>
                                        Generate Email Draft
                                    </>
                                )}
                            </Button>
                        </div>
                    ) : (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="space-y-4"
                        >
                            <div className="space-y-2">
                                <Label>Subject Line</Label>
                                <Input value={emailData.subject} readOnly className="font-medium bg-muted/50" />
                            </div>
                            <div className="space-y-2">
                                <Label>Email Body</Label>
                                <Textarea
                                    value={emailData.body}
                                    readOnly
                                    className="h-64 font-mono text-sm bg-muted/50 leading-relaxed resize-none"
                                />
                            </div>
                        </motion.div>
                    )}
                </div>

                {emailData && (
                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button variant="outline" onClick={() => setEmailData(null)}>
                            Regenerate
                        </Button>
                        <Button onClick={handleCopy} className="gap-2">
                            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                            {copied ? 'Copied to Clipboard' : 'Copy Email'}
                        </Button>
                    </DialogFooter>
                )}
            </DialogContent>
        </Dialog>
    );
}
