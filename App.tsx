
import React, { useState, useCallback, useEffect, useRef } from 'react';
// FIX: Corrected typo from DESIGN_STYYLES to DESIGN_STYLES
import { DESIGN_STYLES, LOADING_MESSAGES } from './constants';
import { DesignStyle, ChatMessage, RoomAnalysis } from './types';
import * as geminiService from './services/geminiService';
import * as visionAIService from './services/visionAIService';
import { Icon } from './components/Icons';

// --- Helper Functions ---
const fileToBase64 = (file: File): Promise<{ base64: string, mimeType: string }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1];
      resolve({ base64, mimeType: file.type });
    };
    reader.onerror = (error) => reject(error);
  });
};

// --- Child Components (defined outside App to prevent re-renders) ---

const ApiQuotaBanner = () => (
    <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-800 p-4" role="alert">
        <p className="font-bold">Demonstration Mode</p>
        <p>The API key being used has a usage quota of zero, which blocks all requests. The app is running with placeholder data. To enable full functionality, please <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="underline font-semibold">enable billing for your project</a> or use a different API key.</p>
    </div>
);

interface ImageUploaderProps {
  onImageUpload: (file: File) => void;
  isLoading: boolean;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, isLoading }) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImageUpload(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onImageUpload(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto text-center p-8">
      <label
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors"
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6">
          <Icon name="upload" className="w-10 h-10 mb-4 text-gray-500" />
          <p className="mb-2 text-sm text-gray-500"><span className="font-semibold">Click to upload</span> or drag and drop</p>
          <p className="text-xs text-gray-500">A photo of your room (PNG, JPG, WEBP)</p>
        </div>
        <input id="dropzone-file" type="file" className="hidden" onChange={handleFileChange} accept="image/png, image/jpeg, image/webp" disabled={isLoading} />
      </label>
    </div>
  );
};


interface LoadingIndicatorProps {
  message: string;
}

const LoadingIndicator: React.FC<LoadingIndicatorProps> = ({ message }) => (
    <div className="flex flex-col items-center justify-center space-y-4 p-8 text-center">
        <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-indigo-500"></div>
        <p className="text-lg font-medium text-gray-700">{message}</p>
        <p className="text-sm text-gray-500">AI is working its magic. This may take a few moments.</p>
    </div>
);


interface StyleCarouselProps {
    styles: DesignStyle[];
    generatedImages: Record<string, string>;
    selectedStyle: string | null;
    onSelectStyle: (styleName: string) => void;
    isLoading: boolean;
}

const StyleCarousel: React.FC<StyleCarouselProps> = ({ styles, generatedImages, selectedStyle, onSelectStyle, isLoading }) => (
    <div className="w-full py-4">
        <h2 className="text-2xl font-bold text-center mb-4 text-gray-800">Choose a Style</h2>
        <div className="flex space-x-4 p-4 overflow-x-auto snap-x snap-mandatory">
            {styles.map(style => {
                const imageUrl = generatedImages[style.name];
                const isSelected = selectedStyle === style.name;
                return (
                    <div key={style.name} className="flex-shrink-0 snap-center w-48 text-center">
                        <button
                            onClick={() => onSelectStyle(style.name)}
                            disabled={!imageUrl || isLoading}
                            className={`w-full rounded-lg overflow-hidden border-4 transition-all duration-300 ${isSelected ? 'border-indigo-500 shadow-2xl' : 'border-transparent hover:border-indigo-300'} disabled:opacity-50 disabled:cursor-not-allowed`}
                        >
                            <div className="w-full h-32 bg-gray-200 flex items-center justify-center">
                                {imageUrl ? (
                                    <img src={`data:image/svg+xml;base64,${imageUrl}`} alt={style.name} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-6 h-6 border-2 border-dashed rounded-full animate-spin border-gray-400"></div>
                                )}
                            </div>
                        </button>
                        <p className={`mt-2 font-medium truncate ${isSelected ? 'text-indigo-600' : 'text-gray-700'}`}>{style.name}</p>
                    </div>
                );
            })}
        </div>
    </div>
);


interface ImageComparatorProps {
  originalImage: string;
  generatedImage: string;
}

const ImageComparator: React.FC<ImageComparatorProps> = ({ originalImage, generatedImage }) => {
    const [sliderPosition, setSliderPosition] = useState(50);
    const imageContainerRef = useRef<HTMLDivElement>(null);

    const handleMove = (clientX: number) => {
        if (!imageContainerRef.current) return;
        const rect = imageContainerRef.current.getBoundingClientRect();
        const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
        const percent = (x / rect.width) * 100;
        setSliderPosition(percent);
    };

    const handleMouseMove = (e: React.MouseEvent) => handleMove(e.clientX);
    const handleTouchMove = (e: React.TouchEvent) => handleMove(e.touches[0].clientX);

    return (
        <div className="w-full max-w-4xl mx-auto my-8 px-4">
            <div
                ref={imageContainerRef}
                className="relative w-full aspect-[4/3] rounded-xl overflow-hidden select-none cursor-ew-resize group shadow-lg"
                onMouseMove={handleMouseMove}
                onTouchMove={handleTouchMove}
            >
                {/* Generated Image (Top Layer) */}
                <div className="absolute inset-0">
                    <img src={`data:image/svg+xml;base64,${generatedImage}`} alt="Generated Design" className="w-full h-full object-cover" />
                </div>
                {/* Original Image (Clipped Layer) */}
                <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}>
                    <img src={`data:image/jpeg;base64,${originalImage}`} alt="Original Room" className="w-full h-full object-cover" />
                </div>
                {/* Slider Handle */}
                <div className="absolute inset-y-0 w-1 bg-white/80 backdrop-blur-sm cursor-ew-resize" style={{ left: `${sliderPosition}%`, transform: 'translateX(-50%)' }}>
                    <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-white/80 backdrop-blur-sm border-2 border-white flex items-center justify-center shadow-md">
                        <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 9l4-4 4 4m0 6l-4 4-4-4"></path>
                        </svg>
                    </div>
                </div>
                <div className="absolute top-4 left-4 bg-black/50 text-white text-xs font-semibold px-2 py-1 rounded-full">ORIGINAL</div>
                <div className="absolute top-4 right-4 bg-black/50 text-white text-xs font-semibold px-2 py-1 rounded-full">GENERATED</div>
            </div>
        </div>
    );
};

interface ChatInterfaceProps {
    messages: ChatMessage[];
    onSendMessage: (message: string) => void;
    isLoading: boolean;
    isDisabled: boolean;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ messages, onSendMessage, isLoading, isDisabled }) => {
    const [input, setInput] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }

    useEffect(scrollToBottom, [messages]);
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (input.trim() && !isLoading && !isDisabled) {
            onSendMessage(input.trim());
            setInput('');
        }
    };

    return (
        <div className={`w-full max-w-2xl mx-auto mt-8 border border-gray-200 rounded-lg shadow-md bg-white ${isDisabled ? 'opacity-50' : ''}`}>
            <div className="p-4 border-b flex items-center space-x-2">
                <Icon name="sparkles" className="w-6 h-6 text-indigo-500" />
                <h3 className="text-lg font-semibold text-gray-800">Refine Your Design</h3>
            </div>
            <div className="h-80 overflow-y-auto p-4 space-y-4">
                {messages.map((msg) => (
                    <div key={msg.id} className={`flex items-end gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        {msg.role !== 'user' && <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">AI</div>}
                        <div className={`max-w-xs md:max-w-md p-3 rounded-2xl ${msg.role === 'user' ? 'bg-indigo-500 text-white rounded-br-none' : 'bg-gray-200 text-gray-800 rounded-bl-none'}`}>
                            <p className="text-sm">{msg.text}</p>
                        </div>
                    </div>
                ))}
                 {isLoading && (
                    <div className="flex items-end gap-2 justify-start">
                        <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">AI</div>
                        <div className="max-w-xs md:max-w-md p-3 rounded-2xl bg-gray-200 text-gray-800 rounded-bl-none">
                            <div className="flex items-center space-x-1">
                                <span className="w-2 h-2 bg-gray-500 rounded-full animate-pulse"></span>
                                <span className="w-2 h-2 bg-gray-500 rounded-full animate-pulse delay-75"></span>
                                <span className="w-2 h-2 bg-gray-500 rounded-full animate-pulse delay-150"></span>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>
            <form onSubmit={handleSubmit} className="p-4 border-t flex items-center space-x-2">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={isDisabled ? "Select a style to start chatting" : "e.g., Make the walls a light blue"}
                    className="flex-grow p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none disabled:bg-gray-100"
                    disabled={isLoading || isDisabled}
                />
                <button type="submit" className="bg-indigo-600 text-white p-2.5 rounded-lg hover:bg-indigo-700 disabled:bg-indigo-300" disabled={isLoading || isDisabled}>
                    <Icon name="send" className="w-5 h-5" />
                </button>
            </form>
        </div>
    );
};


// --- Main App Component ---

export default function App() {
  const [originalImage, setOriginalImage] = useState<{ base64: string, mimeType: string } | null>(null);
  const [generatedImages, setGeneratedImages] = useState<Record<string, string>>({});
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0]);
  const [error, setError] = useState<string | null>(null);

  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [roomAnalysis, setRoomAnalysis] = useState<RoomAnalysis | null>(null);
  
  const imageRefinementKeywords = ['make', 'change', 'add', 'remove', 'replace', 'put', 'give', 'turn'];

  useEffect(() => {
    geminiService.startChat();
  }, []);

  const handleImageUpload = useCallback(async (file: File) => {
    setIsLoading(true);
    setGeneratedImages({});
    setSelectedStyle(null);
    setChatHistory([]);
    setError(null);

    try {
        const { base64, mimeType } = await fileToBase64(file);
        setOriginalImage({ base64, mimeType });

        // With the mocked service, we can generate these "images" quickly
        // without worrying about rate limits.
        for (const [index, style] of DESIGN_STYLES.entries()) {
            setLoadingMessage(`Generating ${style.name} style... (${index + 1}/${DESIGN_STYLES.length})`);
            // The service now returns a mock image and won't throw a quota error.
            const imgBase64 = await geminiService.generateStyledImage(base64, mimeType, style.prompt);
            setGeneratedImages(prev => ({ ...prev, [style.name]: imgBase64 }));
        }
        
    } catch (err) {
        // This catch block is now for general errors like file reading failing.
        console.error("Upload or generation failed:", err);
        setError("Something went wrong. Please try uploading your image again.");
    } finally {
        setIsLoading(false);
    }
  }, []);

  const handleSendMessage = useCallback(async (message: string) => {
    if (!selectedStyle || !originalImage) return;

    setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'user', text: message }]);
    setIsChatLoading(true);

    const isImageRequest = imageRefinementKeywords.some(keyword => message.toLowerCase().includes(keyword));
    const currentGeneratedImage = generatedImages[selectedStyle];

    try {
      if(isImageRequest && currentGeneratedImage) {
        setChatHistory(prev => [...prev, { id: `${Date.now()}-system`, role: 'system', text: "Ok, I'm updating the design based on your request..."}]);
        const newImageBase64 = await geminiService.refineImage(currentGeneratedImage, 'image/jpeg', message);
        setGeneratedImages(prev => ({...prev, [selectedStyle]: newImageBase64}));
        // Use a more robust way to remove the temporary message
        setChatHistory(prev => prev.filter(m => m.id !== `${Date.now()}-system`)); 
        setChatHistory(prev => [...prev, { id: `${Date.now()}-system-done`, role: 'system', text: "Here's the updated version! What do you think?"}]);
      } else {
        const responseText = await geminiService.sendMessageToChat(message, selectedStyle);
        setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'model', text: responseText }]);
      }
    } catch (err) {
      console.error("Chat error:", err);
      setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'system', text: "Sorry, I couldn't process that request. Please try again."}]);
    } finally {
      setIsChatLoading(false);
    }
  }, [selectedStyle, originalImage, generatedImages]);

  const selectedGeneratedImage = selectedStyle ? generatedImages[selectedStyle] : null;

  return (
    <div className="min-h-screen bg-gray-50">
      <ApiQuotaBanner />
      <header className="text-center p-8 bg-white border-b">
        <h1 className="text-4xl font-bold text-gray-900 tracking-tight">AI Interior Design Consultant</h1>
        <p className="mt-2 text-lg text-gray-600 max-w-2xl mx-auto">Upload a photo of your space and watch it transform.</p>
      </header>
      
      <main className="py-10 px-4">
        {!originalImage && <ImageUploader onImageUpload={handleImageUpload} isLoading={isLoading} />}

        {isLoading && <LoadingIndicator message={loadingMessage} />}
        
        {error && <p className="text-center text-red-500 font-medium">{error}</p>}
        
        {originalImage && !isLoading && (
            <div className='flex flex-col items-center'>
                <StyleCarousel
                    styles={DESIGN_STYLES}
                    generatedImages={generatedImages}
                    selectedStyle={selectedStyle}
                    onSelectStyle={setSelectedStyle}
                    isLoading={isLoading}
                />
                
                {selectedGeneratedImage && (
                  <>
                    <ImageComparator originalImage={originalImage.base64} generatedImage={selectedGeneratedImage} />
                    <ChatInterface
                      messages={chatHistory}
                      onSendMessage={handleSendMessage}
                      isLoading={isChatLoading}
                      isDisabled={!selectedStyle}
                    />
                  </>
                )}
            </div>
        )}
      </main>

      <footer className="text-center py-6 text-sm text-gray-500 border-t mt-12">
        <p>Powered by Gemini. For inspiration purposes only.</p>
      </footer>
    </div>
  );
}