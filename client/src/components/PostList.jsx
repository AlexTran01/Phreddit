import { extractLink } from "../utils/extractLink";

export function PostList({sortedPosts, onPostClick, comments, communities,linkFlairs, timeSince}){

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
    

    return(
        <div id="post-list" style={{overflowY:"auto"}}>
            {sortedPosts.map(post=> {
                const pid=post._id;
                const community = communities
                    .find( c => Array.isArray(c.postIDs) && c.postIDs.includes(pid));

                return (
                    <div
                        key={pid}
                        className="post-item"
                        onClick={() => onPostClick(pid)}
                    >
                        <div className="post-topline">
                            {community?.name ?? "Unknown community"} | {post.postedBy} | {timeSince(post.postedDate)}
                        </div>
                        <div className="post-title">{post.title}</div>

                        {post.linkFlairID && (
                            <div className="post-flair">
                                {linkFlairs.find(f => f._id === post.linkFlairID)?.content || ''}
                            </div>
                        )}

                        <div className="post-content-preview">
                            {getContentWithLink(post.content).slice(0, 80)}
                            {getContentWithLink(post.content).length > 80 && '...'}
                        </div>

                        <div className="post-stats">
                            Views: {post.views} | Comments: {countComments(post.commentIDs, comments)}
                        </div>
                    </div>
                )})}
        </div>
    );
}