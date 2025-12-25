'use client';

import { useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, X, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface PDFUploaderProps {
    onTextExtracted: (text: string, fileName: string) => void;
    isLoading?: boolean;
}

export function PDFUploader({ onTextExtracted, isLoading }: PDFUploaderProps) {
    const [isDragOver, setIsDragOver] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isExtracting, setIsExtracting] = useState(false);

    const extractText = useCallback(async (pdfFile: File) => {
        setIsExtracting(true);
        setError(null);

        try {
            // Using pdf.js for client-side extraction
            const pdfjsLib = await import('pdfjs-dist');

            // Set worker path - using unpkg for better version support
            pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

            const arrayBuffer = await pdfFile.arrayBuffer();
            const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;


            let fullText = '';

            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const textContent = await page.getTextContent();
                const pageText = textContent.items
                    .map((item) => ('str' in item ? item.str : ''))
                    .join(' ');
                fullText += pageText + '\n\n';
            }

            if (fullText.trim().length === 0) {
                throw new Error('No text found in PDF. Please ensure the PDF contains readable text.');
            }

            onTextExtracted(fullText.trim(), pdfFile.name);
        } catch (err) {
            console.error('PDF extraction error:', err);
            setError(err instanceof Error ? err.message : 'Failed to extract text from PDF');
        } finally {
            setIsExtracting(false);
        }
    }, [onTextExtracted]);

    const handleDrop = useCallback(
        (e: React.DragEvent<HTMLDivElement>) => {
            e.preventDefault();
            setIsDragOver(false);

            const droppedFile = e.dataTransfer.files[0];
            if (droppedFile?.type === 'application/pdf') {
                setFile(droppedFile);
                extractText(droppedFile);
            } else {
                setError('Please upload a PDF file');
            }
        },
        [extractText]
    );

    const handleFileSelect = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            const selectedFile = e.target.files?.[0];
            if (selectedFile?.type === 'application/pdf') {
                setFile(selectedFile);
                extractText(selectedFile);
            } else if (selectedFile) {
                setError('Please upload a PDF file');
            }
        },
        [extractText]
    );

    const handleRemove = () => {
        setFile(null);
        setError(null);
    };

    return (
        <Card
            className={`relative overflow-hidden transition-all duration-300 ${isDragOver
                ? 'border-primary border-2 bg-primary/5'
                : 'border-dashed border-2 border-muted-foreground/25 hover:border-muted-foreground/50'
                }`}
            onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
        >
            <AnimatePresence mode="wait">
                {!file ? (
                    <motion.div
                        key="upload"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="p-8 md:p-12 text-center"
                    >
                        <motion.div
                            animate={{
                                y: isDragOver ? -10 : 0,
                                scale: isDragOver ? 1.1 : 1,
                            }}
                            transition={{ type: 'spring', stiffness: 300 }}
                            className="mb-4"
                        >
                            <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
                                <Upload className="h-8 w-8 text-primary" />
                            </div>
                        </motion.div>

                        <h3 className="text-lg font-semibold mb-2">
                            {isDragOver ? 'Drop your contract here' : 'Upload your contract'}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-4">
                            Drag and drop a PDF file, or click to browse
                        </p>

                        <input
                            type="file"
                            accept=".pdf"
                            onChange={handleFileSelect}
                            className="hidden"
                            id="pdf-upload"
                            disabled={isLoading || isExtracting}
                        />
                        <label htmlFor="pdf-upload">
                            <Button
                                variant="outline"
                                className="cursor-pointer"
                                disabled={isLoading || isExtracting}
                                asChild
                            >
                                <span>Select PDF File</span>
                            </Button>
                        </label>
                    </motion.div>
                ) : (
                    <motion.div
                        key="file"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="p-6"
                    >
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                                <FileText className="h-6 w-6 text-primary" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="font-medium truncate">{file.name}</p>
                                <p className="text-sm text-muted-foreground">
                                    {(file.size / 1024).toFixed(1)} KB
                                </p>
                            </div>
                            {!isLoading && !isExtracting && (
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={handleRemove}
                                    className="flex-shrink-0"
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            )}
                        </div>

                        {isExtracting && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                className="mt-4"
                            >
                                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                                    <motion.div
                                        className="h-full bg-primary"
                                        initial={{ width: '0%' }}
                                        animate={{ width: '100%' }}
                                        transition={{ duration: 2, ease: 'easeInOut' }}
                                    />
                                </div>
                                <p className="text-sm text-muted-foreground mt-2 text-center">
                                    Extracting text from PDF...
                                </p>
                            </motion.div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Error message */}
            <AnimatePresence>
                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="px-6 pb-4"
                    >
                        <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive">
                            <AlertCircle className="h-4 w-4 flex-shrink-0" />
                            <p className="text-sm">{error}</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Laser line animation on drag */}
            {isDragOver && (
                <motion.div
                    className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent"
                    initial={{ top: 0 }}
                    animate={{ top: '100%' }}
                    transition={{ duration: 1, repeat: Infinity }}
                />
            )}
        </Card>
    );
}
