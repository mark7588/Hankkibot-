import React, { useState } from 'react';
import { MessageSquare, Send } from 'lucide-react';

const RecipeFeedback = ({ recipeName, onFeedbackSubmit }) => {
    const [feedback, setFeedback] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState('');
    const [showForm, setShowForm] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!feedback.trim() || isSubmitting) return;

        setIsSubmitting(true);
        setMessage('');

        try {
            const response = await fetch('http://localhost:5001/recipe-feedback', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    recipe_name: recipeName,
                    feedback: feedback.trim(),
                    user_id: `user_${Date.now()}` // Simple user ID for demo
                }),
            });

            const data = await response.json();

            if (response.ok) {
                setMessage('Thanks for your feedback!');
                setFeedback('');
                setShowForm(false);
                if (onFeedbackSubmit) {
                    onFeedbackSubmit(data);
                }
            } else {
                setMessage(`Error: ${data.error}`);
            }
        } catch (error) {
            setMessage('Failed to submit feedback. Please try again.');
            console.error('Feedback submission error:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!showForm) {
        return (
            <button
                onClick={() => setShowForm(true)}
                className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
            >
                <MessageSquare size={16} />
                <span>Leave feedback</span>
            </button>
        );
    }

    return (
        <div className="mt-3 p-3 bg-gray-50 rounded-lg">
            <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Feedback for {recipeName}
                    </label>
                    <textarea
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                        placeholder="Share your experience with this recipe..."
                        className="w-full p-2 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        rows={3}
                        disabled={isSubmitting}
                    />
                </div>
                
                <div className="flex justify-between items-center">
                    <button
                        type="button"
                        onClick={() => {
                            setShowForm(false);
                            setFeedback('');
                            setMessage('');
                        }}
                        className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800"
                        disabled={isSubmitting}
                    >
                        Cancel
                    </button>
                    
                    <button
                        type="submit"
                        disabled={!feedback.trim() || isSubmitting}
                        className="flex items-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                    >
                        {isSubmitting ? (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                            <>
                                <Send size={16} />
                                <span>Submit</span>
                            </>
                        )}
                    </button>
                </div>
                
                {message && (
                    <p className={`text-sm ${
                        message.includes('Error') || message.includes('Failed')
                            ? 'text-red-600'
                            : 'text-green-600'
                    }`}>
                        {message}
                    </p>
                )}
            </form>
        </div>
    );
};

export default RecipeFeedback;
