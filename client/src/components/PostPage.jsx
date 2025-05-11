import timeSince from "../utils/timeSince";
import { CommentSection } from "./CommentSection";
import { extractLink } from "../utils/extractLink";
import axios from "axios";
import { useState } from "react";

export function PostPage({
    post, 
    communities, 
    linkFlairs, 
    comments, 
    setCurrentView, 
    setCommentPost, 
    setComment,
    isGuest = false,
    user,
    users
}){

    const creator = users.find(user => user._id.toString() === post.postedBy.toString());
    const creatorName = creator.firstName.charAt(0).toUpperCase() + creator.firstName.substring(1).toLowerCase() +" "+  creator.lastName.charAt(0).toUpperCase() + creator.lastName.substring(1).toLowerCase();

    const [votes, setVotes] = useState(
        (post.positiveVoteCount || 0) - (post.negativeVoteCount || 0)
    );
    const [isVoting, setIsVoting] = useState(false);
    const hasAlreadyVoted = post.voters?.includes(user?._id);
    const canVote = !!user && user.karma >= 50 && !hasAlreadyVoted;
    
    async function handleVote(type) {
        console.log("handleVote called with:", { type, canVote, isVoting, user });
        if (!canVote || isVoting) return;
        setIsVoting(true);
        try {
            const res = await axios.post(
                `http://localhost:8000/posts/${post._id}/vote`,
                { vote: type },
                { withCredentials: true }
            );
            setVotes(res.data.votes);
        } catch (e) {
            console.error("Vote error", e);
            alert("Just only vote once");
        } finally {
            setIsVoting(false);
        }
    }

    console.log("PostPage data", {
        user,
        karma: user?.karma,
        postVoters: post.voters,
    });

    
    function findCommunityForPost(postID) {
        console.log("postId looking for", postID);
        for (let c of communities) {
            console.log(" community:", c._id, "postIDs:", c.postIDs);
          if (c.postIDs.includes(postID)) {
            return c;
          }
        }
        return null;
    }
    const community = findCommunityForPost(post._id);
    // console.log("mathced community", community);
    
    if(!community){
        return <p>Community Not Found</p>;
    }

    function cmtCount(cmtArray) {
        let numCmt = cmtArray.length;
        for(const cmtID of cmtArray){
          const cmt = comments.find(c=>c._id === cmtID);
          if(!cmt || !Array.isArray(cmt.commentIDs)){
            continue;
          }
          numCmt = numCmt + cmtCount(cmt.commentIDs);
        }
        return numCmt;
    }
    
    function getCmtArray(cmtIDsArray){
        // create cmtArray:
        let cmtArray = [];
        for(const cmtID of cmtIDsArray){
          const cmt = comments.find(c=>c._id === cmtID);
          if(cmt)
            cmtArray.push(cmt);
        }
    
        return cmtArray;
    }

    function CmtSort(array, indicator = "Newest"){
        if(indicator ==="Newest")
            array.sort((a, b) => new Date(b.commentedDate) - new Date(a.commentedDate));
        if(indicator === "Oldest")
          ;
        if(indicator === "Active")
          ;
    }

    function commentClick(post){
        setCommentPost(post);
        setCurrentView("new-comment-page");
    }

    const lf = post.linkFlairID;
    let flair = null;
    if(lf){
        flair = linkFlairs.find(f => f._id === lf);
    }
    
    //get comments and sort it.
    const cmtArray = getCmtArray(post.commentIDs);
    CmtSort(cmtArray, "Newest");

    return(
        <>
        <div className="content-header" style={{ borderBottom: '1px solid rgb(0, 0, 0)' }}>
            <div className="content-header-1st-line">{findCommunityForPost(post._id)?.name ?? 'Unknown Community' } | {timeSince(post.postedDate)}</div>
            <div className="content-header-2nd-line">Posted by: {creatorName}</div>
            <div className="content-header-3rd-line"><h2 className="content-header-title">{post.title}</h2></div>
            {lf && flair && (
                <div className="post-flair">{flair.content}</div>
            )}
            <div className="content-header-5th-line">
                {(extractLink(post.content) || "").map((ct, i)=>{
                    if (ct.type === "text"){
                        return (<span key={i}>{ct.content}</span>);
                    }else{
                        return (<a key={i} href={ct.url}>{ct.text}</a>)
                    }
                } 
            )}</div>
            <div className="content-header-6th-line">
                Views: {post.views} 
                {` | Comments : ${cmtCount(post.commentIDs)}`}
                {` | Votes: ${votes}`}
            </div>
            {isGuest ? (
                <div className="vote-controls">
                    <span>Vote: </span>
                    <button className="vote-guest-view" disabled>▲</button>
                    <button className="vote-guest-view" disabled>▼</button>
                </div>
            ) : (
                <div className="vote-controls">
                    <span>Vote: </span>
                    <button 
                        className="vote-btn"
                        disabled={!canVote || isVoting}
                        onClick={() => handleVote("up")}
                    >
                        ▲
                    </button>
                    <button 
                        className="vote-btn"
                        disabled={!canVote || isVoting}
                        onClick={() => handleVote("down")}
                    >
                        ▼
                    </button>
                </div>
            )}
            <div className="content-header-7th-line">
                {isGuest ? (
                    <button className="btn-guest-view" disabled>
                        Add a comment
                    </button>
                ) : (
                    <button className="button comment-button" onClick={() => commentClick(post)}>
                        Add a comment
                    </button>
                )}
            </div>
        </div>

       <CommentSection 
        cmtArray={cmtArray} 
        comments={comments} 
        depth={0} 
        setCurrentView={setCurrentView} 
        setComment={setComment}
        CmtSort={CmtSort}
        getCmtArray={getCmtArray}
        users={users}
        user={user}
        />

        </>
        
    );
}