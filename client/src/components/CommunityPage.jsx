import React, {useState,useEffect} from 'react';
import timeSince from '../utils/timeSince';
import '../stylesheets/community-page.css';
import { SortButton } from './SortButton';
import { extractLink } from '../utils/extractLink';

export default function CommunityPage({
    community,
    posts = [],
    comments = [],
    linkFlairs = [],
    onPostClick
}) {
 
    console.log(community)

    function countComments(ids, comments) {
        return ids.reduce((total, id) => {
          const c = comments.find(c => c._id === id);
          return total + 1 + (c ? countComments(c.commentIDs, comments) : 0);
        }, 0);
    }

    const [filteredPosts, setFilteredPosts] = useState([]);

    useEffect(() => {
        const comPosts = posts.filter(p => community.postIDs.includes(p._id));
        comPosts.sort((a,b) => new Date(b.postedDate) -  new Date(a.postedDate));
        setFilteredPosts(comPosts);
    }, [community, posts]);

    const createdStr = timeSince(community.startDate);
    const postCount = community.postIDs.length;
    const memberCount = community.memberCount;

    return (
        <div>
            <div className="community-header-container">
                <h2>{community.name}</h2>
                <p style={{fontWeight: 700}}>{
                    extractLink(community.description).map(
                        (ct, i)=>{
                            if (ct.type === "text"){
                                return (<span key={i}>{ct.content}</span>);
                            }else{
                                return (<a key={i} href={ct.url}>{ct.text}</a>)
                            }
                        }
                )}</p>
                <div className="desc-created-and-sort">
                    <div className="desc-created">
                        <p>Created {createdStr}</p>
                        <p>{postCount} posts | {memberCount} members</p>
                    </div>
                    <SortButton posts={filteredPosts} setSortedPosts={setFilteredPosts} allComments={comments}/>
                </div>
            </div>

            <hr className ="header-separator"/>

            <p style={{ fontWeight: 700, fontSize: '1.2rem' }}>{filteredPosts.length} Posts</p>

            <div id="post-list">
                {filteredPosts.map(post => {
                const flairObj = linkFlairs.find(f => f._id === post.linkFlairID);

                return (
                    <div key={post._id}
                        className="post-item"
                        onClick={() => onPostClick(post._id)}
                    >

                        <div className="post-topline">
                            {post.postedBy} | {timeSince(post.postedDate)}
                        </div>
                        <div className="post-title">{post.title}</div>
                        {flairObj && <div className="post-flair">{flairObj.content}</div>}
                        <div className="post-content-preview">
                            {post.content.slice(0,80)}{post.content.length>80 && '...'}
                        </div>
                        <div className="post-stats">
                            Views: {post.views} | 
                            {' | '}Comments: {countComments(post.commentIDs, comments)}
                            {' | '}Votes: {(post.positiveVoteCount||0) - (post.negativeVoteCount||0)}
                        </div>
                    </div>
                );
            })}
        </div>
    </div>
    );
}
