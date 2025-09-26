import React, { useState } from 'react';
import StarRating from './StarRating';
import RecipeFeedback from './RecipeFeedback';
import RecipeStats from './RecipeStats';

const RecipeRating = ({ recipeName, onRatingUpdate }) => {
    const [userRating, setUserRating] = useState(0);
    const [showRating, setShowRating] = useState(false);

    const handleRatingSubmit = (data) => {
        setUserRating(data.rating);
        if (onRatingUpdate) {
            onRatingUpdate(data);
        }
    };

    const handleFeedbackSubmit = (data) => {
        if (onRatingUpdate) {
            onRatingUpdate(data);
        }
    };

    if (!recipeName) return null;

    return (
        <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-gray-700">
                    Rate this recipe: {recipeName}
                </h3>
                {!showRating && (
                    <button
                        onClick={() => setShowRating(true)}
                        className="text-sm text-blue-600 hover:text-blue-800"
                    >
                        Rate Recipe
                    </button>
                )}
            </div>

            {showRating && (
                <div className="space-y-4">
                    <StarRating
                        recipeName={recipeName}
                        onRatingSubmit={handleRatingSubmit}
                        initialRating={userRating}
                    />
                    
                    <RecipeFeedback
                        recipeName={recipeName}
                        onFeedbackSubmit={handleFeedbackSubmit}
                    />
                </div>
            )}

            <div className="mt-3 pt-3 border-t border-gray-200">
                <RecipeStats recipeName={recipeName} />
            </div>
        </div>
    );
};

export default RecipeRating;
