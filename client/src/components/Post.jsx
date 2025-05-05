import { useEffect, useState } from "react"
import timeSince from "../utils/timeSince"
import { extractLink } from "../utils/extractLink";
export function Post({post, communities, linkFlairs, comments,countComments, onPostClick}){

    const [numViews, setNumView] = useState(post.views);
    const [numComments] = useState(countComments(post.commentIDs, comments));
   
    useEffect(
        ()=>{console.log("views in useeffect: "+post.views);
            setNumView(post.views)},[post.views]);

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

    const ctWithLink = getContentWithLink(post.content);

    return (
        <div
        key={post.postID}
        className="post-item"
        onClick={() => onPostClick(post.postID)}
        >
            <div className="post-topline">
                {communities.find(c => c.postIDs.includes(post.postID))?.name} | {post.postedBy} | {timeSince(post.postedDate)}
            </div>

            <div className="post-title">{post.title}</div>

            {post.linkFlairID && (
                <div className="post-flair">
                    {linkFlairs.find(f => f.linkFlairID === post.linkFlairID)?.content || ''}
                </div>
            )}

            <div className="post-content-preview">
                {ctWithLink.slice(0,80)}
                {ctWithLink>80 && '...'}
            </div>

            <div className="post-stats">
                Views: {numViews} | Comments: {numComments}
            </div>

        </div>)
}