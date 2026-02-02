import React, { useState, useCallback } from 'react';
import { Upload, X, FileText, Image, File, Loader2, Check, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { uploadDocument, DOCUMENT_TYPES } from './services/documentUpload';

export default function DocumentUploader({ 
    onUploadComplete,
    propertyId,
    unitId,
    tenantId,
    allowedTypes = null, // null = all types
    maxFiles = 10,
    maxSizeMB = 25,
    className = ''
}) {
    const [files, setFiles] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [dragActive, setDragActive] = useState(false);

    const handleDrag = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    }, []);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        const droppedFiles = [...e.dataTransfer.files];
        addFiles(droppedFiles);
    }, []);

    const handleFileSelect = (e) => {
        const selectedFiles = [...e.target.files];
        addFiles(selectedFiles);
        e.target.value = '';
    };

    const addFiles = (newFiles) => {
        const validFiles = newFiles.filter(file => {
            if (file.size > maxSizeMB * 1024 * 1024) {
                alert(`${file.name} ist zu groß (max ${maxSizeMB}MB)`);
                return false;
            }
            return true;
        }).slice(0, maxFiles - files.length);

        setFiles(prev => [
            ...prev,
            ...validFiles.map(file => ({
                file,
                id: Math.random().toString(36).substr(2, 9),
                name: file.name,
                size: file.size,
                type: guessDocumentType(file.name),
                status: 'pending', // pending, uploading, done, error
                progress: 0,
                error: null
            }))
        ]);
    };

    const guessDocumentType = (filename) => {
        const lower = filename.toLowerCase();
        if (lower.includes('mietvertrag') || lower.includes('vertrag')) return 'mietvertrag';
        if (lower.includes('nebenkosten') || lower.includes('abrechnung')) return 'nebenkostenabrechnung';
        if (lower.includes('protokoll')) return 'protokoll';
        if (lower.includes('rechnung')) return 'rechnung';
        if (lower.includes('bescheid')) return 'bescheid';
        if (/\.(jpg|jpeg|png|gif|webp)$/i.test(lower)) return 'foto';
        return 'sonstiges';
    };

    const removeFile = (id) => {
        setFiles(prev => prev.filter(f => f.id !== id));
    };

    const updateFileType = (id, type) => {
        setFiles(prev => prev.map(f => f.id === id ? { ...f, type } : f));
    };

    const uploadAll = async () => {
        setUploading(true);

        for (const fileItem of files) {
            if (fileItem.status === 'done') continue;

            setFiles(prev => prev.map(f => 
                f.id === fileItem.id ? { ...f, status: 'uploading', progress: 30 } : f
            ));

            try {
                const result = await uploadDocument(fileItem.file, {
                    name: fileItem.name,
                    document_type: fileItem.type,
                    property_id: propertyId,
                    unit_id: unitId,
                    tenant_id: tenantId
                });

                setFiles(prev => prev.map(f => 
                    f.id === fileItem.id ? { ...f, status: 'done', progress: 100, document: result.document } : f
                ));
            } catch (error) {
                setFiles(prev => prev.map(f => 
                    f.id === fileItem.id ? { ...f, status: 'error', error: error.message } : f
                ));
            }
        }

        setUploading(false);
        
        const uploadedDocs = files.filter(f => f.status === 'done').map(f => f.document);
        if (onUploadComplete && uploadedDocs.length > 0) {
            onUploadComplete(uploadedDocs);
        }
    };

    const getFileIcon = (filename) => {
        if (/\.(jpg|jpeg|png|gif|webp)$/i.test(filename)) return Image;
        if (/\.(pdf|doc|docx)$/i.test(filename)) return FileText;
        return File;
    };

    const formatSize = (bytes) => {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    const allDone = files.length > 0 && files.every(f => f.status === 'done');
    const hasErrors = files.some(f => f.status === 'error');

    return (
        <div className={className}>
            {/* Drop Zone */}
            <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${
                    dragActive 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-200 hover:border-gray-300'
                }`}
            >
                <input
                    type="file"
                    multiple
                    onChange={handleFileSelect}
                    className="hidden"
                    id="file-upload"
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.webp"
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                    <Upload className={`w-10 h-10 mx-auto mb-3 ${dragActive ? 'text-blue-500' : 'text-gray-400'}`} />
                    <p className="font-medium text-gray-700">
                        Dateien hierher ziehen oder <span className="text-blue-600">auswählen</span>
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                        PDF, Word, Bilder • Max {maxSizeMB}MB pro Datei
                    </p>
                </label>
            </div>

            {/* File List */}
            {files.length > 0 && (
                <div className="mt-4 space-y-3">
                    {files.map((fileItem) => {
                        const FileIcon = getFileIcon(fileItem.name);
                        return (
                            <div 
                                key={fileItem.id}
                                className={`flex items-center gap-3 p-3 rounded-lg border ${
                                    fileItem.status === 'error' ? 'border-red-200 bg-red-50' :
                                    fileItem.status === 'done' ? 'border-green-200 bg-green-50' :
                                    'border-gray-200 bg-white'
                                }`}
                            >
                                <FileIcon className={`w-8 h-8 flex-shrink-0 ${
                                    fileItem.status === 'error' ? 'text-red-400' :
                                    fileItem.status === 'done' ? 'text-green-500' :
                                    'text-gray-400'
                                }`} />
                                
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium text-sm truncate">{fileItem.name}</p>
                                    <p className="text-xs text-gray-500">{formatSize(fileItem.size)}</p>
                                    
                                    {fileItem.status === 'uploading' && (
                                        <Progress value={fileItem.progress} className="h-1 mt-1" />
                                    )}
                                    {fileItem.status === 'error' && (
                                        <p className="text-xs text-red-600 mt-1">{fileItem.error}</p>
                                    )}
                                </div>

                                {fileItem.status === 'pending' && (
                                    <Select 
                                        value={fileItem.type} 
                                        onValueChange={(v) => updateFileType(fileItem.id, v)}
                                    >
                                        <SelectTrigger className="w-40 h-8 text-xs">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {Object.entries(DOCUMENT_TYPES)
                                                .filter(([key]) => !allowedTypes || allowedTypes.includes(key))
                                                .map(([key, val]) => (
                                                    <SelectItem key={key} value={key}>{val.label}</SelectItem>
                                                ))
                                            }
                                        </SelectContent>
                                    </Select>
                                )}

                                {fileItem.status === 'uploading' && (
                                    <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
                                )}
                                {fileItem.status === 'done' && (
                                    <Check className="w-5 h-5 text-green-500" />
                                )}
                                {fileItem.status === 'error' && (
                                    <AlertCircle className="w-5 h-5 text-red-500" />
                                )}

                                {(fileItem.status === 'pending' || fileItem.status === 'error') && (
                                    <button 
                                        onClick={() => removeFile(fileItem.id)}
                                        className="p-1 hover:bg-gray-100 rounded"
                                    >
                                        <X className="w-4 h-4 text-gray-400" />
                                    </button>
                                )}
                            </div>
                        );
                    })}

                    {/* Actions */}
                    <div className="flex gap-3 pt-2">
                        {!allDone && (
                            <>
                                <Button 
                                    variant="outline" 
                                    onClick={() => setFiles([])}
                                    disabled={uploading}
                                >
                                    Abbrechen
                                </Button>
                                <Button 
                                    onClick={uploadAll}
                                    disabled={uploading || files.filter(f => f.status === 'pending').length === 0}
                                    className="bg-blue-600 hover:bg-blue-700"
                                >
                                    {uploading ? (
                                        <>
                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            Lädt hoch...
                                        </>
                                    ) : (
                                        `${files.filter(f => f.status === 'pending').length} Datei(en) hochladen`
                                    )}
                                </Button>
                            </>
                        )}
                        {allDone && (
                            <Button 
                                variant="outline"
                                onClick={() => setFiles([])}
                            >
                                Weitere Dateien hochladen
                            </Button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}