import timeSince from "../utils/timeSince";
import { extractLink } from "../utils/extractLink";

export function CommentSection({cmtArray, comments, depth, setCurrentView, setComment, getCmtArray, CmtSort, users}){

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


    return(
        <div className="comment-section" style={{marginLeft: `${depth}rem`}}>
            {cmtArray.map(comment=> (
                <div key={comment._id}>
                    <div className={"comment-at-depth-"+depth} style={{borderLeft: '2px solid rgb(138, 137, 137)', paddingLeft: '1rem', marginBottom: '1rem'}}>
                        <div className="comment-first-line"> {getCreatorName(comment.commentedBy)} | {timeSince(comment.commentedDate)}</div>
                        <div className="comment-second-line">{extractLink(comment.content).map((ct, i)=>{
                            if (ct.type === "text"){
                                return (<span key={i}>{ct.content}</span>);
                            }else{
                                return (<a key={i} href={ct.url}>{ct.text}</a>)
                            }
                        })}</div>
                        <div className="comment-third-line">
                            <button className="reply-btn" onClick={() => onReplyClick(comment)}>
                                Reply
                            </button>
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
                    />
                </div>
                
            ))}

        </div>
    );
}