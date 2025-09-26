import React, { useState } from 'react';
import { Star } from 'lucide-react';

const StarRating = ({ recipeName, onRatingSubmit, initialRating = 0, disabled = false }) => {
    const [rating, setRating] = useState(initialRating);
    const [hover, setHover] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState('');

    const handleRatingSubmit = async (selectedRating) => {
        if (disabled || isSubmitting) return;
        
        setIsSubmitting(true);
        setMessage('');
        
        try {
            const response = await fetch('http://localhost:5001/rate-recipe', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    recipe_name: recipeName,
                    rating: selectedRating,
                    user_id: `user_${Date.now()}` // Simple user ID for demo
                }),
            });

            const data = await response.json();
            
            if (response.ok) {
                setRating(selectedRating);
                setMessage(`Thanks! Rated ${recipeName} ${selectedRating} stars`);
                if (onRatingSubmit) {
                    onRatingSubmit(data);
                }
            } else {
                setMessage(`Error: ${data.error}`);
            }
        } catch (error) {
            setMessage('Failed to submit rating. Please try again.');
            console.error('Rating submission error:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="flex flex-col items-center space-y-2">
            <div className="flex space-x-1">
                {[1, 2, 3, 4, 5].map((star) => (
                    <button
                        key={star}
                        type="button"
                        onClick={() => handleRatingSubmit(star)}
                        onMouseEnter={() => !disabled && setHover(star)}
                        onMouseLeave={() => !disabled && setHover(0)}
                        disabled={disabled || isSubmitting}
                        className={`transition-colors ${
                            disabled || isSubmitting
                                ? 'cursor-not-allowed opacity-50'
                                : 'cursor-pointer hover:scale-110'
                        }`}
                    >
                        <Star
                            size={24}
                            className={`${
                                star <= (hover || rating)
                                    ? 'text-yellow-400 fill-current'
                                    : 'text-gray-300'
                            } transition-colors`}
                        />
                    </button>
                ))}
            </div>
            
            {rating > 0 && (
                <p className="text-sm text-gray-600">
                    {rating} star{rating !== 1 ? 's' : ''}
                </p>
            )}
            
            {message && (
                <p className={`text-sm ${
                    message.includes('Error') || message.includes('Failed')
                        ? 'text-red-600'
                        : 'text-green-600'
                }`}>
                    {message}
                </p>
            )}
            
            {isSubmitting && (
                <p className="text-sm text-gray-500">Submitting...</p>
            )}
        </div>
    );
};

export default StarRating;
