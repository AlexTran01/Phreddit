import React, {useState,useEffect} from 'react';
import timeSince from '../utils/timeSince';
import '../stylesheets/community-page.css';
import { SortButton } from './SortButton';
import { extractLink } from '../utils/extractLink';
import { ToastContainer, toast } from 'react-toastify';
import axios from 'axios';

export default function CommunityPage({
    community,
    posts = [],
    comments = [],
    linkFlairs = [],
    onPostClick,
    users,
    user,
    setCurrentView
}) {
 
    function countComments(ids, comments) {
        return ids.reduce((total, id) => {
          const c = comments.find(c => c._id === id);
          return total + 1 + (c ? countComments(c.commentIDs, comments) : 0);
        }, 0);
    }

    function getCreatorName(id){
        //return "" if no creataeduser
        if(!id)
            return "N/a"
        const creator = users.find(user => user._id.toString() === id.toString());
        const creatorName = creator.firstName.charAt(0).toUpperCase() + creator.firstName.substring(1).toLowerCase() +" "+  creator.lastName.charAt(0).toUpperCase() + creator.lastName.substring(1).toLowerCase();
        return creatorName;
    }

    const creatorName = getCreatorName(community.creator);

    const [filteredPosts, setFilteredPosts] = useState([]);

    useEffect(() => {
        const comPosts = posts.filter(p => community.postIDs.includes(p._id));
        comPosts.sort((a,b) => new Date(b.postedDate) -  new Date(a.postedDate));
        setFilteredPosts(comPosts);
    }, [community, posts]);

    const createdStr = timeSince(community.startDate);
    const postCount = community.postIDs.length;
    const memberCount = community.memberCount;

    const isJoin = community.members.includes(user?._id.toString());
    
    async function handleJoin() {
        try{
            const res = await axios.post("http://localhost:8000/appPage/jointCommunity",{community: community},{withCredentials: true})
            toast.success(res.data?.message);
            setCurrentView("home");
        }catch(e){
            console.log(e);
            toast.error(e.response?.data?.message || "unknown error")
        }
    }

    async function handleLeave(){
        try{
            const res = await axios.post("http://localhost:8000/appPage/leaveCommunity",{community: community},{withCredentials: true})
            toast.success(res.data?.message);
            setCurrentView("home");
        }catch(e){
            console.log(e);
            toast.error(e.response?.data?.message || "unknown error")
        }
    }

    return (
        <div>
            <ToastContainer pauseOnHover={false} autoClose={2000} position="top-right"/>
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
                        <p>Created {createdStr} by {creatorName}</p>
                        <p>{postCount} posts | {memberCount} members</p>
                        {isJoin && user && <button className='button' style={{marginLeft:"0"}} onClick={handleLeave}>Leave Community</button>}
                        {!isJoin && user && <button className='button' style={{marginLeft:"0"}} onClick={handleJoin}>Join Community</button>}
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
                            {getCreatorName(post.postedBy)} | {timeSince(post.postedDate)}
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
