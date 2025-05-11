import timeSince from "../utils/timeSince";
import { extractLink } from "../utils/extractLink";
import axios from "axios";
import { useState } from "react";

export function CommentSection({
    cmtArray, 
    comments, 
    depth, 
    setCurrentView, 
    setComment, 
    getCmtArray, 
    CmtSort,
    user,
    users
}){

    const isGuest = !user;
    function onReplyClick(comment){
        setCurrentView("new-comment-page");
        setComment(comment);
    }

    function getCreatorName(id){
        const creator = users.find(user => user._id.toString() === id.toString());
        const creatorName = creator.firstName.charAt(0).toUpperCase() + creator.firstName.substring(1).toLowerCase() +" "+  creator.lastName.charAt(0).toUpperCase() + creator.lastName.substring(1).toLowerCase();
        return creatorName;
    }
    

    CmtSort(cmtArray);

    const [votesMap, setVotesMap] = useState(
        Object.fromEntries(cmtArray.map(c => [c._id, c.positiveVoteCount - c.negativeVoteCount]))
    );
    const [busyMap, setBusyMap] = useState({});

    async function handleVote(commentId, type) {
        const comment = comments.find(c => c._id === commentId);
        const hasVoted = comment.voters?.includes(user?._id);
        const canVote  = user && user.karma >= 50 && !hasVoted;
        if (!canVote || busyMap[commentId]) return;

        setBusyMap(m => ({ ...m, [commentId]: true }));
        try {
            const res = await axios.post(
            `http://localhost:8000/comments/${commentId}/vote`,
            { vote: type },
            { withCredentials: true }
        );
            setVotesMap(m => ({ ...m, [commentId]: res.data.votes }));
        } catch {
            alert("Just only vote on each comment once");
        } finally {
            setBusyMap(m => ({ ...m, [commentId]: false }));
        }
    }


    return(
        <div className="comment-section" style={{marginLeft: `${depth}rem`}}>
            {cmtArray.map(comment=> {
                const votes    = votesMap[comment._id];
                const isBusy   = busyMap[comment._id];
                const hasVoted = comment.voters?.includes(user?._id);
                const canVote  = user && user.karma >= 50 && !hasVoted;
            return (
                <div key={comment.id}>
                    <div className={"comment-at-depth-"+depth} style={{borderLeft: '2px solid rgb(138, 137, 137)', paddingLeft: '1rem', marginBottom: '1rem'}}>
                        <div className="comment-first-line"> 
                            {getCreatorName(comment.commentedBy)} | {timeSince(comment.commentedDate)}
                            {' | Votes: '}{votes}
                        </div>
                        <div className="comment-second-line">{extractLink(comment.content).map((ct, i)=>{
                            if (ct.type === "text"){
                                return (<span key={i}>{ct.content}</span>);
                            }else{
                                return (<a key={i} href={ct.url}>{ct.text}</a>)
                            }
                        })}</div>
                        <div className="comment-third-line">
                            <button disabled={!canVote || isBusy} onClick={() => handleVote(comment._id, 'up')}>▲</button>
                            <button disabled={!canVote || isBusy} onClick={() => handleVote(comment._id, 'down')}>▼</button>
                            {isGuest ? (
                                <button className="btn-guest-view" disabled>
                                    Reply
                                </button>
                            ) : (
                                <button
                                    className="reply-btn"
                                    onClick={() => onReplyClick(comment)}
                                >
                                    Reply
                                </button>
                            )}
                        </div>
                    </div>
                    <CommentSection
                        cmtArray={getCmtArray(comment.commentIDs)}
                        comments={comments}
                        depth = {depth+1}
                        setCurrentView={setCurrentView}
                        setComment={setComment}
                        getCmtArray={getCmtArray}
                        CmtSort={CmtSort}
                        users={users}
                        user={user}
                    />
                </div>
            );
})}

        </div>
    );
}