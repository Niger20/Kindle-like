import React, { useState, useRef } from 'react';
import { Modal } from '../common/Modal';
import { Book } from '../../types/book';
import { BookService } from '../../storage/bookService';
import { UploadCloud, CheckCircle2, AlertCircle, FileText, BookOpen } from 'lucide-react';

interface ImportBookModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBookImported: (book: Book, openImmediately: boolean) => void;
}

export const ImportBookModal: React.FC<ImportBookModalProps> = ({
  isOpen,
  onClose,
  onBookImported,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressStage, setProgressStage] = useState('');
  const [progressPercent, setProgressPercent] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [importedBook, setImportedBook] = useState<Book | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetState = () => {
    setIsDragging(false);
    setIsProcessing(false);
    setProgressStage('');
    setProgressPercent(0);
    setErrorMsg(null);
    setImportedBook(null);
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  const handleFileProcess = async (file: File) => {
    setErrorMsg(null);
    setIsProcessing(true);
    setProgressStage('Iniciando importación...');
    setProgressPercent(10);

    try {
      const book = await BookService.importBook(file, (stage, percent) => {
        setProgressStage(stage);
        setProgressPercent(percent);
      });
      setImportedBook(book);
    } catch (err: any) {
      console.error(err);
      if (err.message && err.message.includes('compatible')) {
        setErrorMsg('Este formato todavía no es compatible. Por favor utiliza archivos EPUB, PDF o TXT.');
      } else {
        setErrorMsg('No pudimos abrir este documento. Comprueba que el archivo no esté corrupto.');
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileProcess(e.target.files[0]);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={importedBook ? 'Libro añadido' : 'Importar un libro'}
      maxWidth="520px"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Success State */}
        {importedBook && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 16, padding: '12px 0' }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                backgroundColor: 'rgba(16, 185, 129, 0.12)',
                color: '#10B981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CheckCircle2 size={36} />
            </div>

            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 4 }}>
                {importedBook.title}
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                {importedBook.author} · {importedBook.format.toUpperCase()}
              </p>
            </div>

            <div style={{ display: 'flex', gap: 12, width: '100%', marginTop: 8 }}>
              <button
                className="btn-add-book"
                style={{ flex: 1 }}
                onClick={() => {
                  onBookImported(importedBook, true);
                  handleClose();
                }}
              >
                <BookOpen size={18} />
                <span>Leer ahora</span>
              </button>
              <button
                style={{
                  flex: 1,
                  padding: '12px 16px',
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--text-primary)',
                  fontWeight: 600,
                  fontSize: '0.92rem',
                }}
                onClick={() => {
                  onBookImported(importedBook, false);
                  handleClose();
                }}
              >
                Volver a biblioteca
              </button>
            </div>
          </div>
        )}

        {/* Processing State */}
        {isProcessing && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 16, padding: '24px 0' }}>
            <div
              style={{
                width: 50,
                height: 50,
                borderRadius: '50%',
                border: '3px solid var(--border-subtle)',
                borderTopColor: 'var(--color-accent)',
                animation: 'pulseGlow 1.2s infinite ease-in-out',
              }}
            />
            <div>
              <h4 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: 4 }}>
                {progressStage}
              </h4>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Esto puede tardar unos segundos...
              </p>
            </div>
            <div
              style={{
                width: '100%',
                maxWidth: 320,
                height: 6,
                backgroundColor: 'var(--border-subtle)',
                borderRadius: 999,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${progressPercent}%`,
                  backgroundColor: 'var(--color-accent)',
                  transition: 'width 200ms ease',
                }}
              />
            </div>
          </div>
        )}

        {/* Error State */}
        {errorMsg && (
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 12,
              padding: '14px 16px',
              backgroundColor: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              borderRadius: 'var(--radius-md)',
              color: '#EF4444',
            }}
          >
            <AlertCircle size={20} style={{ flexShrink: 0, marginTop: 2 }} />
            <p style={{ fontSize: '0.9rem', lineHeight: 1.4 }}>{errorMsg}</p>
          </div>
        )}

        {/* Normal Import Form */}
        {!importedBook && !isProcessing && (
          <>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleInputChange}
              accept=".epub,.pdf,.txt,.md,text/plain,application/epub+zip,application/pdf"
              style={{ display: 'none' }}
            />

            <div
              className={`dropzone-box ${isDragging ? 'drag-active' : ''}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="dropzone-icon">
                <UploadCloud size={28} />
              </div>
              <div>
                <h4 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: 4 }}>
                  Selecciona o arrastra tu libro aquí
                </h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  Formatos compatibles: <strong>EPUB, PDF, TXT, Markdown</strong>
                </p>
              </div>
              <button
                type="button"
                className="btn-add-book"
                style={{ marginTop: 4, width: '100%', maxWidth: 220 }}
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
              >
                <FileText size={18} />
                <span>Seleccionar archivo</span>
              </button>
            </div>

            <div
              style={{
                fontSize: '0.8rem',
                color: 'var(--text-tertiary)',
                textAlign: 'center',
                lineHeight: 1.5,
              }}
            >
              🔒 <strong>100% Privado:</strong> Tu archivo se procesa y almacena directamente en este navegador. Nunca se sube a internet.
            </div>
          </>
        )}
      </div>
    </Modal>
  );
};
