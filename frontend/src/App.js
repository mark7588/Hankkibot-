import React, { useState, useRef, useEffect } from 'react';
import { Send, CornerDownLeft, Bot, User, Loader2, ChefHat } from 'lucide-react';
import './App.css';

// Mock function to simulate processing markdown (bold, lists, etc.)
// In a real app, you'd use a library like 'marked' or 'react-markdown'
const SimpleMarkdown = ({ text }) => {
    const formatText = (txt) => {
        // Simple bold formatting **text** -> <strong>text</strong>
        txt = txt.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        // Simple list formatting * item -> <li>item</li>
        txt = txt.replace(/^\s*\*\s(.*)/gm, '<li>$1</li>');
        // Wrap list items in <ul>
        if (txt.includes('<li>')) {
            txt = `<ul>${txt}</ul>`;
        }
        return { __html: txt };
    };

    return <div dangerouslySetInnerHTML={formatText(text)} />;
};


const App = () => {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    const handleSend = async () => {
        if (input.trim() === '' || isLoading) return;

        const userMessage = { text: input, sender: 'user' };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        // Add a placeholder for the bot's response
        setMessages(prev => [...prev, { text: '', sender: 'bot' }]);
        
        try {
            const response = await fetch('http://localhost:5001/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ question: input }),
            });

            if (!response.body) return;

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let done = false;

            while (!done) {
                const { value, done: readerDone } = await reader.read();
                done = readerDone;
                const chunk = decoder.decode(value, { stream: true });
                
                // Process Server-Sent Events
                const lines = chunk.split('\n\n');
                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        try {
                            const json = JSON.parse(line.substring(6));
                            if (json.token) {
                                setMessages(prev => {
                                    const lastMessage = prev[prev.length - 1];
                                    if (lastMessage && lastMessage.sender === 'bot') {
                                        return [
                                            ...prev.slice(0, -1),
                                            { ...lastMessage, text: lastMessage.text + json.token }
                                        ];
                                    }
                                    return prev;
                                });
                            }
                             if (json.error) {
                                setMessages(prev => {
                                     const lastMessage = prev[prev.length - 1];
                                     if (lastMessage && lastMessage.sender === 'bot') {
                                         return [
                                             ...prev.slice(0, -1),
                                             { ...lastMessage, text: `Error: ${json.error}`, isError: true }
                                         ];
                                     }
                                     return prev;
                                });
                             }
                        } catch (error) {
                            console.error("Failed to parse JSON chunk:", line);
                        }
                    }
                }
            }
        } catch (error) {
            console.error("Fetch error:", error);
             setMessages(prev => {
                const lastMessage = prev[prev.length - 1];
                if (lastMessage && lastMessage.sender === 'bot') {
                     return [
                         ...prev.slice(0, -1),
                         { text: "Failed to connect to the server. Please ensure the backend is running and reachable.", sender: 'bot', isError: true }
                     ];
                }
                return [...prev, { text: "Failed to connect to the server. Please ensure the backend is running and reachable.", sender: 'bot', isError: true }];
            });
        } finally {
            setIsLoading(false);
            // Ensure input is focused after response is complete
             setTimeout(() => inputRef.current?.focus(), 100);
        }
    };
    
    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };
    
    const handleSuggestionClick = (suggestion) => {
        setInput(suggestion);
         setTimeout(() => handleSend(), 100); // Allow state to update before sending
    }

    const WelcomeScreen = () => (
        <div className="welcome-screen">
            <div className="welcome-icon">
                <ChefHat size={40} color="white" />
            </div>
            <h1>Korean Food Cooking Assistant</h1>
            <p>Ask me anything about Korean recipes!</p>
            <div className="suggestions-grid">
                <button onClick={() => handleSuggestionClick("How do I make Kimchi Jjigae?")} className="suggestion-card">
                    <p>How do I make Kimchi Jjigae?</p>
                </button>
                <button onClick={() => handleSuggestionClick("What are the ingredients for Bulgogi?")} className="suggestion-card">
                    <p>What are the ingredients for Bulgogi?</p>
                </button>
                <button onClick={() => handleSuggestionClick("Can you give me the instructions for Bibimbap?")} className="suggestion-card">
                    <p>Instructions for Bibimbap?</p>
                </button>
                <button onClick={() => handleSuggestionClick("What kind of noodles are used in Japchae?")} className="suggestion-card">
                    <p>What noodles are in Japchae?</p>
                </button>
            </div>
        </div>
    );

    return (
        <div className="chat-container">
            <header className="chat-header">
                <div className="chat-header-icon">
                    <ChefHat size={20} />
                </div>
                <h1>Korean Food Cooking Assistant</h1>
            </header>
            <main className="messages-container">
                 {messages.length === 0 ? <WelcomeScreen /> : 
                    messages.map((msg, index) => (
                        <div key={index} className={`message-wrapper ${msg.sender}`}>
                             {msg.sender === 'bot' && (
                                <div className={`message-avatar bot ${msg.isError ? 'error' : ''}`}>
                                    <Bot size={20} />
                                </div>
                            )}
                            <div className={`message-bubble ${msg.sender} ${msg.isError ? 'error' : ''}`}>
                                {msg.text ? <SimpleMarkdown text={msg.text} /> : (
                                    <div className="loading-dots">
                                        <div className="loading-dot"></div>
                                        <div className="loading-dot"></div>
                                        <div className="loading-dot"></div>
                                    </div>
                                )}
                            </div>
                            {msg.sender === 'user' && (
                                 <div className="message-avatar user">
                                    <User size={20} />
                                </div>
                            )}
                        </div>
                    ))
                }
                <div ref={messagesEndRef} />
            </main>
            <footer className="input-container">
                <div className="input-wrapper">
                    <textarea
                        ref={inputRef}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder="Ask about a recipe..."
                        className="message-input"
                        rows={1}
                        disabled={isLoading}
                    />
                    <button
                        onClick={handleSend}
                        disabled={isLoading || !input.trim()}
                        className="send-button"
                    >
                        {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
                    </button>
                </div>
            </footer>
        </div>
    );
};

export default App;
