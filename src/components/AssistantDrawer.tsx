import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  Bot, 
  X, 
  Sparkles, 
  AlertCircle, 
  CheckCircle2, 
  MoreHorizontal,
  ChevronDown,
  Image as ImageIcon,
  Mic,
  Square,
  Paperclip,
  Trash2
} from 'lucide-react';
import { cn } from '../utils';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  isError?: boolean;
  isFunctionCall?: boolean;
  status?: 'sending' | 'sent' | 'error';
  attachment?: {
    type: 'image' | 'audio';
    url: string;
  };
}

interface AssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onRegisterExpense: (data: { amount: number; date: string; description: string; category: string }) => void;
  userName: string;
  availableBalance: number;
}

export const AssistantDrawer = ({ isOpen, onClose, onRegisterExpense, userName, availableBalance }: AssistantDrawerProps) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: `¡Hola ${userName}! Soy tu asistente financiero. ¿En qué puedo ayudarte hoy? Puedes decirme un gasto, subir una foto de un recibo o enviarme una nota de voz.` }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [selectedFile, setSelectedFile] = useState<{ file: File; preview: string; type: 'image' | 'audio' } | null>(null);
  const [errorType, setErrorType] = useState<'quota' | 'demand' | 'general' | null>(null);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      setRecordingTime(0);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isRecording]);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = (reader.result as string).split(',')[1];
        resolve(base64String);
      };
      reader.onerror = error => reject(error);
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const type = file.type.startsWith('image/') ? 'image' : 'audio';
    const preview = URL.createObjectURL(file);
    setSelectedFile({ file, preview, type });
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const file = new File([blob], 'recording.webm', { type: 'audio/webm' });
        const preview = URL.createObjectURL(blob);
        setSelectedFile({ file, preview, type: 'audio' });
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
    } catch (err) {
      console.error('Error accessing microphone:', err);
      alert('No se pudo acceder al micrófono. Por favor, verifica los permisos.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!input.trim() && !selectedFile) || isLoading) return;

    const currentInput = input;
    const currentFile = selectedFile;
    
    const userMessage: Message = { 
      role: 'user', 
      content: currentInput || (currentFile?.type === 'image' ? 'Imagen enviada' : 'Audio enviado'),
      attachment: currentFile ? { type: currentFile.type, url: currentFile.preview } : undefined
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setSelectedFile(null);
    setIsLoading(true);
    setErrorType(null);

    try {
      const chatHistory = await Promise.all(messages.map(async m => {
        const parts: any[] = [{ text: m.content }];
        // Note: For simplicity in this demo, we only send text history. 
        // Real implementations might re-send historical images but that's expensive.
        return {
          role: m.role === 'user' ? 'user' : 'model',
          parts
        };
      }));
      
      const currentParts: any[] = [];
      if (currentInput) currentParts.push({ text: currentInput });
      if (currentFile) {
        const base64Data = await fileToBase64(currentFile.file);
        currentParts.push({
          inlineData: {
            mimeType: currentFile.file.type,
            data: base64Data
          }
        });
      }

      chatHistory.push({ role: 'user', parts: currentParts });

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          messages: chatHistory,
          userName,
          availableBalance
        }),
      });

      const contentType = response.headers.get("content-type");
      let data;
      
      if (contentType && contentType.includes("application/json")) {
        data = await response.json();
      } else {
        const errorText = await response.text();
        throw new Error(`El servidor respondió con un error (${response.status}): ${errorText.substring(0, 100)}`);
      }

      if (!response.ok) {
        if (data.status === 429) setErrorType('quota');
        else if (data.status === 503) setErrorType('demand');
        else setErrorType('general');
        
        throw new Error(data.error || 'Error al comunicarse con el asistente');
      }

      if (data.functionCalls && data.functionCalls.length > 0) {
        for (const fc of data.functionCalls) {
          if (fc.name === 'registerExpense') {
            onRegisterExpense(fc.args);
            setMessages(prev => [...prev, { 
              role: 'assistant', 
              content: `✅ Gasto registrado: ${fc.args.description} por $${fc.args.amount.toLocaleString()} en la categoría ${fc.args.category}.`,
              isFunctionCall: true
            }]);
          }
        }
      }

      if (data.text) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.text }]);
      }

    } catch (err: any) {
      console.error(err);
      let errorMessage = 'Lo siento, ocurrió un error inesperado.';
      
      if (errorType === 'quota') {
        errorMessage = 'He alcanzado mi límite de mensajes por ahora. Intenta de nuevo más tarde.';
      } else if (errorType === 'demand') {
        errorMessage = 'El asistente está muy solicitado en este momento. Por favor, intenta de nuevo en un minuto.';
      } else {
        errorMessage = `Error: ${err.message}`;
      }

      setMessages(prev => [...prev, { role: 'assistant', content: errorMessage, isError: true }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-dark-bg/60 backdrop-blur-sm z-[100] md:hidden"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full md:w-[400px] bg-dark-card border-l border-dark-border z-[101] flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="p-6 border-b border-dark-border flex items-center justify-between bg-dark-bg/30 backdrop-blur-md">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-accent rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-accent/20">
                  <Bot size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-white tracking-tight">Asistente Inteligente</h3>
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                    <span className="text-[10px] text-dark-text-secondary uppercase font-black tracking-widest">En línea</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-white/5 rounded-xl text-dark-text-secondary transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Messages */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar"
            >
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn(
                    "flex flex-col max-w-[85%]",
                    msg.role === 'user' ? "ml-auto items-end" : "mr-auto items-start"
                  )}
                >
                  <div className={cn(
                    "p-4 rounded-2xl text-sm font-medium leading-relaxed shadow-sm",
                    msg.role === 'user' 
                      ? "bg-indigo-accent text-white rounded-tr-none" 
                      : msg.isError 
                        ? "bg-red-500/10 border border-red-500/20 text-red-400 rounded-tl-none"
                        : msg.isFunctionCall
                          ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-tl-none"
                          : "bg-dark-bg border border-dark-border text-white rounded-tl-none"
                  )}>
                    {msg.content}
                    {msg.attachment && (
                      <div className="mt-3 overflow-hidden rounded-xl border border-white/10 bg-white/5">
                        {msg.attachment.type === 'image' ? (
                          <img src={msg.attachment.url} alt="Adjunto" className="w-full h-auto max-h-48 object-cover" />
                        ) : (
                          <div className="flex items-center gap-3 p-3 text-white">
                            <Mic size={18} className="text-indigo-accent" />
                            <span className="text-xs font-bold uppercase tracking-widest">Audio enviado</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  <span className="text-[9px] text-dark-text-secondary mt-1.5 font-bold uppercase tracking-widest opacity-50 px-1">
                    {msg.role === 'user' ? 'Tú' : 'Asistente AI'}
                  </span>
                </motion.div>
              ))}

              {isLoading && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col items-start mr-auto max-w-[85%]"
                >
                  <div className="p-4 bg-dark-bg border border-dark-border rounded-2xl rounded-tl-none flex items-center gap-1">
                    <motion.div
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1, repeat: Infinity }}
                      className="w-1.5 h-1.5 bg-indigo-accent rounded-full"
                    />
                    <motion.div
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1, repeat: Infinity, delay: 0.2 }}
                      className="w-1.5 h-1.5 bg-indigo-accent rounded-full"
                    />
                    <motion.div
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1, repeat: Infinity, delay: 0.4 }}
                      className="w-1.5 h-1.5 bg-indigo-accent rounded-full"
                    />
                  </div>
                </motion.div>
              )}
            </div>

            {/* Input Area */}
            <div className="p-6 bg-dark-bg/30 border-t border-dark-border">
              {errorType && (
                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3">
                  <AlertCircle size={18} className="text-red-400 shrink-0 mt-0.5" />
                  <p className="text-xs text-red-400 leading-normal">
                    {errorType === 'quota' ? 'Límite de mensajes alcanzado.' : 
                     errorType === 'demand' ? 'Servidor saturado. Reintentando...' : 
                     'Error de conexión.'}
                  </p>
                </div>
              )}

              {/* Attachment Preview */}
              {selectedFile && (
                <div className="mb-4 p-2 bg-dark-bg border border-dark-border rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-dark-card flex items-center justify-center">
                    {selectedFile.type === 'image' ? (
                      <img src={selectedFile.preview} alt="Vista previa" className="w-full h-full object-cover" />
                    ) : (
                      <Mic size={20} className="text-indigo-accent" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-white font-bold truncate">
                      {selectedFile.type === 'image' ? 'Imagen seleccionada' : 'Audio listo'}
                    </p>
                    <p className="text-[10px] text-dark-text-secondary uppercase tracking-widest font-black">
                      {selectedFile.file.name}
                    </p>
                  </div>
                  <button 
                    onClick={() => setSelectedFile(null)}
                    className="p-2 hover:bg-red-500/10 text-dark-text-secondary hover:text-red-400 rounded-xl transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              )}

              {/* Recording UI */}
              {isRecording && (
                <div className="mb-4 p-4 bg-indigo-accent/10 border border-indigo-accent/20 rounded-2xl flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                    <span className="text-xs text-indigo-accent font-bold uppercase tracking-widest">
                      Grabando... {formatTime(recordingTime)}
                    </span>
                  </div>
                  <button 
                    onClick={stopRecording}
                    className="p-2 bg-indigo-accent text-white rounded-xl shadow-lg shadow-indigo-accent/20"
                  >
                    <Square size={16} />
                  </button>
                </div>
              )}
              
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isLoading || isRecording}
                    className="p-3 text-dark-text-secondary hover:text-white hover:bg-white/5 rounded-xl transition-all disabled:opacity-30"
                  >
                    <ImageIcon size={20} />
                  </button>
                  <button
                    onClick={isRecording ? stopRecording : startRecording}
                    disabled={isLoading || (!!selectedFile && selectedFile.type === 'image')}
                    className={cn(
                      "p-3 rounded-xl transition-all disabled:opacity-30",
                      isRecording 
                        ? "text-red-400 bg-red-400/10" 
                        : "text-dark-text-secondary hover:text-white hover:bg-white/5"
                    )}
                  >
                    <Mic size={20} />
                  </button>
                </div>

                <form 
                  onSubmit={handleSubmit}
                  className="relative flex-1 flex items-center"
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*,audio/*"
                    className="hidden"
                  />
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={isRecording ? "Grabando audio..." : "Escribe un mensaje..."}
                    disabled={isLoading || isRecording}
                    className="w-full bg-dark-bg border border-dark-border rounded-2xl pl-4 pr-14 py-4 text-white placeholder:text-dark-text-secondary/50 outline-none focus:border-indigo-accent transition-all font-medium disabled:opacity-50"
                  />
                  <button
                    type="submit"
                    disabled={isLoading || isRecording || (!input.trim() && !selectedFile)}
                    className="absolute right-2 p-2.5 bg-indigo-accent text-white rounded-xl hover:bg-indigo-accent/80 transition-all disabled:bg-dark-border disabled:text-dark-text-secondary shadow-lg shadow-indigo-accent/20"
                  >
                    <Send size={20} />
                  </button>
                </form>
              </div>
              <p className="mt-3 text-[10px] text-center text-dark-text-secondary font-medium flex items-center justify-center gap-1.5 opacity-40">
                <Sparkles size={10} />
                Potenciado por Gemini AI
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
