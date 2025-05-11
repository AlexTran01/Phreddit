import { PostList } from "./PostList";
import { SortButton } from "./SortButton";
import timeSince from "../utils/timeSince";

export function SearchPage({keyWord, posts, comments, communities, linkFlairs, onPostClick, setSortedPosts, sortedPosts, userCommunityIds, users}){

    return (
        <>
            <div className="home-header-container">
                <h2>Result for: {keyWord} </h2>

                <SortButton 
                    posts={sortedPosts} 
                    setSortedPosts={setSortedPosts} 
                    allComments={comments}
                />
            </div>

            <p>{sortedPosts.length} post</p>

            <hr className="header-separator" />

            <div id = "post-list">
                {sortedPosts.length === 0 && (
                    <img src="../image/something_went_wrong.jpg" alt="something went wrong" />
                )}

                {sortedPosts.length !== 0 && (
                    <PostList
                        userCommunityIds={userCommunityIds} 
                        sortedPosts={sortedPosts} 
                        onPostClick={onPostClick} 
                        comments={comments} 
                        communities={communities} 
                        linkFlairs={linkFlairs} 
                        timeSince={timeSince}
                        users={users}
                    />
                )}
            </div>
            
        </>
    );
}