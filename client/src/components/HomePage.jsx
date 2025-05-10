import React, { useState, useEffect } from 'react';
import timeSince from '../utils/timeSince';
import '../stylesheets/home-header.css';
import { SortButton } from './SortButton';
import { PostList } from './PostList';

export default function HomePage({ user, posts = [], communities = [], linkFlairs = [], comments = [], onPostClick}){
    
    const userCommunityIds = user?.communityIDs || [];
    const [sortKey, setSortKey] = useState("Newest");
    const [sortedPosts, setSortedPosts] = useState([]);

    useEffect(() => {
        setSortedPosts([...posts].sort((a,b) => new Date(b.postedDate) - new Date(a.postedDate)));
    }, [posts]);

    return (
        <section>
            <div className="home-header-container">
                <h2>All Posts</h2>
                {/* <SortButton posts={posts} setSortedPosts={setSortedPosts} allComments={comments} /> */}
                <SortButton 
                    posts={posts} 
                    setSortedPosts={setSortedPosts} 
                    allComments={comments}
                />
            </div>

            <hr className="header-separator" />

            <p style={{ fontWeight: 700, fontSize: '1.2rem' }}>{sortedPosts.length} posts</p>

            <PostList
                userCommunityIds={userCommunityIds}
                posts={posts}
                sortKey={sortKey}
                sortedPosts={sortedPosts} 
                onPostClick={onPostClick} 
                comments={comments} 
                communities={communities} 
                linkFlairs={linkFlairs} 
                timeSince={timeSince}
            />

        </section>
    );
}