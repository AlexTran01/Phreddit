import { extractLink } from "../utils/extractLink";
import React from 'react';

export function PostList({  userCommunityIds = [], sortedPosts, onPostClick, comments, communities,linkFlairs, timeSince, users}){

    const [myPosts, otherPosts] = React.useMemo(() => {
        const mine = [];
        const others = [];
        sortedPosts.forEach(post => {
            const community = communities.find(c => c.postIDs.includes(post._id));
            const isMine = community && userCommunityIds.includes(community._id);
            (isMine ? mine : others).push(post);
        });
        return [mine, others];
    }, [sortedPosts, communities, userCommunityIds]);

    function countComments(ids, allComments) {
        return ids.reduce((total, id) => {
          const c = allComments.find(c => c._id === id);
          return total + 1 + (c ? countComments(c.commentIDs, allComments) : 0);
        }, 0);
    }

    function getContentWithLink(str){
        const ctArray = extractLink(str);
        let result = "";
        for(const ct of ctArray){
            if(ct.type === "text"){
                result += ct.content;
            }else if(ct.type === "link")
                result += ct.text;
        }
        return result;
    }
    
    function PostCard({ post }) {
        const community = communities.find(c => Array.isArray(c.postIDs) && c.postIDs.includes(post._id));
        const flair = linkFlairs.find(f => f._id === post.linkFlairID);
        const commentCount = post.commentIDs ? countComments(post.commentIDs, comments) : 0;
        const contentPreview = getContentWithLink(post.content).slice(0, 80) + (getContentWithLink(post.content).length > 80 ? '...' : '');
        const voteCount = (post.positiveVoteCount || 0) - (post.negativeVoteCount || 0);
        const creator = users.find(user => user._id.toString() === post.postedBy.toString());
        const creatorName = creator.firstName.charAt(0).toUpperCase() + creator.firstName.substring(1).toLowerCase() +" "+  creator.lastName.charAt(0).toUpperCase() + creator.lastName.substring(1).toLowerCase();


        return (
            <div className="post-item" onClick={() => onPostClick(post._id)}>
                <div className="post-topline">
                    {community?.name ?? 'Unknown community'} | {creatorName} | {timeSince(post.postedDate)}
                </div>
                <div className="post-title">{post.title}</div>
                {flair && <div className="post-flair">{flair.content}</div>}
                <div className="post-content-preview">{contentPreview}</div>
                <div className="post-stats">
                    {`Views: ${post.views} | 
                    Comments: ${commentCount} | 
                    Votes: ${voteCount}`}
                </div>
            </div>
        );
    }

    return (
        <div id="post-list" style={{ overflowY: "auto" }}>
            {/* Render posts in user's communities */}
            {myPosts.map(post => <PostCard key={post._id} post={post} />)}

            {/* Divider */}
            {userCommunityIds.length > 0 && otherPosts.length > 0 && (
                <div style={{ textAlign: 'center', margin: '1rem 0', color: '#aaa' }}>
                    — Posts from other communities —
                </div>
            )}

            {/* Render other posts */}
            {otherPosts.map(post => <PostCard key={post._id} post={post} />)}
        </div>
    );
}