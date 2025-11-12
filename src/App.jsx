import React, { useState, useEffect } from 'react';
import './index.css';

// Using JSONPlaceholder for mock data
const API_URL = 'https://jsonplaceholder.typicode.com/posts'; 

// Simulate categories for demonstration
const mockCategories = {
    general: [1, 2, 3, 4, 5],
    tech: [6, 7, 8],
    news: [9, 10]
};

function ApiDataFetcher() {
    // 1. State Management (useState)
    const [posts, setPosts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [categoryFilter, setCategoryFilter] = useState('general'); // Initial filter

    // --- Fetching Logic (useEffect - Dependency) ---
    useEffect(() => {
        // Flag to prevent state updates on an unmounted component (cleanup pattern)
        let isMounted = true; 

        const fetchPosts = async () => {
            // Loading State Handling: 
            setIsLoading(true); 

            try {
                // Fetch all mock posts
                const response = await fetch(API_URL);
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const allPosts = await response.json();
                
                if (isMounted) {
                    // Simulate filtering the data based on the categoryFilter state
                    const postIdsToDisplay = mockCategories[categoryFilter] || [];
                    const filteredPosts = allPosts
                        .filter(post => postIdsToDisplay.includes(post.id))
                        // Limit to 5 posts for clean display
                        .slice(0, 5); 

                    // Update states
                    setPosts(filteredPosts);
                    setIsLoading(false);
                }

            } catch (error) {
                console.error("Fetching failed:", error);
                if (isMounted) {
                    setPosts([]); // Clear posts on error
                    setIsLoading(false);
                }
            }
        };

        fetchPosts();

        // Cleanup function for API calls: 
        // This prevents the state from being updated if the component unmounts 
        // while the fetch is still pending (e.g., if a new category is clicked quickly).
        return () => {
            isMounted = false;
        };

    // Dependency array includes categoryFilter. When categoryFilter changes, 
    // this effect re-runs, triggering a new fetch.
    }, [categoryFilter]); 

    // --- User Interaction ---
    const handleFilterChange = (newFilter) => {
        setCategoryFilter(newFilter);
    };

    return (
        <div className="fetcher-container">
            <h1>Dynamic Post Fetcher 📰</h1>

            <div className="filter-controls">
                <button 
                    onClick={() => handleFilterChange('general')}
                    className={categoryFilter === 'general' ? 'active' : ''}
                >
                    General
                </button>
                <button 
                    onClick={() => handleFilterChange('tech')}
                    className={categoryFilter === 'tech' ? 'active' : ''}
                >
                    Technology
                </button>
                <button 
                    onClick={() => handleFilterChange('news')}
                    className={categoryFilter === 'news' ? 'active' : ''}
                >
                    News
                </button>
            </div>

            <h2>Posts in Category: **{categoryFilter.toUpperCase()}**</h2>

            {/* Display: Conditional Rendering */}
            {isLoading ? (
                <div className="loading-state">
                    <p>Loading posts... please wait.</p>
                    <div className="loader"></div>
                </div>
            ) : (
                <ul className="posts-list">
                    {posts.map((post) => (
                        <li key={post.id}>
                            <h3>{post.title}</h3>
                            <p className="post-id">(ID: {post.id})</p>
                        </li>
                    ))}
                    {posts.length === 0 && <p className="no-posts">No posts found for this category.</p>}
                </ul>
            )}
        </div>
    );
}

export default ApiDataFetcher;