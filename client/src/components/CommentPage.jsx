import { useState } from "react";
import { checkLinkFormat } from "../utils/checkLinkFormat";
import axios from 'axios';

export function CommentPage({post, pComment, linkFlairs, comments, communities, setCurrentView, setComment, setCommentPost, onDone}){
    
    const [content, setContent] = useState("");
    const [username, setUsername] = useState("");


    async function handleOnClick(){

        // check whether the use has filled in the required
        if(content.length === 0 || username.length === 0){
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
            commentedBy: username,
            commentedDate: new Date(),
        }
        
        try{
            const res = await axios.post('http://localhost:8000/createComment', {
                cmtInfo: cmtInfo,
                pComment: pComment,
                post: post
            });

            console.log("comment created", res.data);
            
        }catch(err){    
            console.log("unable to create comment", err);
        }
        
        
        setComment(null);
        setUsername("");
        setContent("");

        onDone()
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
            
            <div className="username-container">
                <div className="label-container" style={{display:'flex'}}>
                    <p>Username:</p>
                    <p className="star">*</p>
                </div>
                <textarea className="input-username input" name="text" id="username-text-area" maxLength="100" value={username} onChange={(e)=>{setUsername(e.target.value)}}></textarea>
            </div>  

            <button className="submit-comment-button" onClick={handleOnClick}>Submit commnet</button>
        </div>
    );
}

