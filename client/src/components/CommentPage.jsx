import { useEffect, useState } from "react";
import { checkLinkFormat } from "../utils/checkLinkFormat";
import axios from 'axios';

export function CommentPage({post, pComment, linkFlairs, comments, communities, setCurrentView, setComment, setCommentPost, onDone, commentID, setPostID, setCommentID}){
    
    const [content, setContent] = useState("");

    let currentComment = null;
    useEffect(() => {
        if(!commentID) return;

        currentComment = comments.find(cmt => cmt._id.toString() === commentID.toString());
        setContent(currentComment.content);

    },[commentID])
    
    async function handleDeleteComment() {
        const confirmDelete = window.confirm("Are you sure you want to delete this comment? This action cannot be undone.");
    
        if (!confirmDelete) return;
    
        try {
            const commentToDelete = comments.find(cmt => cmt._id.toString() === commentID.toString());
            if (!commentToDelete) {
                console.error("Comment not found for deletion.");
                return;
            }
    
            const res = await axios.post(
                "http://localhost:8000/appPage/deleteComment",
                { comment: commentToDelete },
                { withCredentials: true }
            );
    
            console.log("Deleted comment:", res.data.message);
            setCommentID(null);
            setCurrentView("profile");
        } catch (e) {
            console.error("Error deleting comment:", e.response?.data?.message || e.message);
        }
    }
    

    async function handleOnClick(){

        // check whether the use has filled in the required
        if(content.length === 0){
            window.alert("please fill in all the required fields.")
            return;
        }

        if(!checkLinkFormat(content)){
            window.alert("the format of the Link is wrong");
            return;
        }

        const cmtInfo = {
            content: content,
            commentIDs: [],
            commentedDate: new Date(),
          };
          if (commentID) cmtInfo._id = commentID;
        
          try {
            const res = await axios.post('http://localhost:8000/createComment', {
              cmtInfo: cmtInfo,
              pComment: pComment, 
              post: post 
            }, { withCredentials: true });
        
            console.log("Comment created:", res.data);
        
          } catch (err) {
            console.log("Unable to create comment:", err);
          }
        
          setComment(null);
          setContent("");
          onDone();
        }

    return(
        <div className="post-content-container">
            <h2 className="header">Create new comment</h2>
            <div className="content-container">
                <div className="label-container" style={{display:'flex'}}>
                    <p>Content:</p>
                    <p className="star">*</p>
                </div>
                <textarea className="input-content input" name="text" id="content-text-area" maxLength="500" value={content} onChange={(e)=>{setContent(e.target.value)}}></textarea>
            </div>
            

            <button className="submit-comment-button" onClick={handleOnClick}>Submit commnet</button>
            {commentID && <button className="button" style={{ width: "148px", marginTop: "10px", marginLeft:0 }} onClick={handleDeleteComment}>Delete Comment</button>}
        </div>
    );
}

