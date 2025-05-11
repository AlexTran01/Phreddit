import timeSince from "../utils/timeSince";
import { extractLink } from "../utils/extractLink";

export function CommentSection({
    cmtArray, 
    comments, 
    depth, 
    setCurrentView, 
    setComment, 
    getCmtArray, 
    CmtSort,
    user,
}){

    const isGuest = !user;
    function onReplyClick(comment){
        setCurrentView("new-comment-page");
        setComment(comment);
    }

    CmtSort(cmtArray);


    return(
        <div className="comment-section" style={{marginLeft: `${depth}rem`}}>
            {cmtArray.map(comment=> (
                <div key={comment.id}>
                    <div className={"comment-at-depth-"+depth} style={{borderLeft: '2px solid rgb(138, 137, 137)', paddingLeft: '1rem', marginBottom: '1rem'}}>
                        <div className="comment-first-line"> 
                            {comment.commentedBy} | {timeSince(comment.commentedDate)}
                            {' | Votes: '}{comment.positiveVoteCount - comment.negativeVoteCount}
                        </div>
                        <div className="comment-second-line">{extractLink(comment.content).map((ct, i)=>{
                            if (ct.type === "text"){
                                return (<span key={i}>{ct.content}</span>);
                            }else{
                                return (<a key={i} href={ct.url}>{ct.text}</a>)
                            }
                        })}</div>
                        <div className="comment-third-line">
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
                        user={user}
                    />
                </div>
                
            ))}

        </div>
    );
}