import React, { useState, useEffect } from 'react';
import { Star, Users, TrendingUp } from 'lucide-react';

const RecipeStats = ({ recipeName }) => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (recipeName) {
            fetchStats();
        }
    }, [recipeName]);

    const fetchStats = async () => {
        setLoading(true);
        setError('');
        
        try {
            const response = await fetch(`http://localhost:5001/recipe-stats?recipe_name=${encodeURIComponent(recipeName)}`);
            const data = await response.json();
            
            if (response.ok) {
                setStats(data.recipe_stats);
            } else {
                setError(data.message || 'No ratings found');
            }
        } catch (err) {
            setError('Failed to load stats');
            console.error('Stats fetch error:', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center space-x-2 text-sm text-gray-500">
                <div className="w-4 h-4 border-2 border-gray-300 border-t-transparent rounded-full animate-spin" />
                <span>Loading stats...</span>
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-sm text-gray-500">
                {error}
            </div>
        );
    }

    if (!stats || stats.total_ratings === 0) {
        return (
            <div className="text-sm text-gray-500">
                No ratings yet
            </div>
        );
    }

    const renderStars = (rating) => {
        return (
            <div className="flex items-center space-x-1">
                {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                        key={star}
                        size={14}
                        className={`${
                            star <= rating
                                ? 'text-yellow-400 fill-current'
                                : 'text-gray-300'
                        }`}
                    />
                ))}
            </div>
        );
    };

    return (
        <div className="flex items-center space-x-4 text-sm text-gray-600">
            <div className="flex items-center space-x-1">
                <Star size={16} className="text-yellow-400" />
                <span className="font-medium">{stats.average_rating.toFixed(1)}</span>
            </div>
            
            <div className="flex items-center space-x-1">
                <Users size={16} />
                <span>{stats.total_ratings} rating{stats.total_ratings !== 1 ? 's' : ''}</span>
            </div>
            
            {stats.feedback && stats.feedback.length > 0 && (
                <div className="flex items-center space-x-1">
                    <TrendingUp size={16} />
                    <span>{stats.feedback.length} feedback</span>
                </div>
            )}
        </div>
    );
};

export default RecipeStats;
