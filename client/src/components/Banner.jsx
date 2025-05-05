import '../stylesheets/banner.css';

export default function Banner({currentView, setCurrentView, searchValue, setSearchValue, setSortedPosts, posts, comments}){

    const buttonId = currentView !== "create-post" ? "create-post-btn": "create-post-btn-creation-view";
    
    function handleClick(){
        if (currentView ==="create-post") return;
        setCurrentView("create-post");
    }

    function handleSeach(e){
        if(e.key !== "Enter") return

        // find array of posts with matching keys
        const string = searchValue.toLowerCase();
        const arrayKeys = new Set(string.split(/\s+/));
        const tempArray = [];
    
            for(const post of posts){
                let isAdded = false;
                for (const key of arrayKeys){
                    if(key){
                        // Check searchKey in title and post content
                        if(((post.title.toLowerCase().includes(key) || post.content.toLowerCase().includes(key))) && !isAdded ){
                            tempArray.push(post);
                            isAdded = true;
                            break;
                        }
                
                        //check searchKey in comment section.
                        else{
                            for (const cmt of post.commentIDs){
                                const comment = comments.find((c) => c.id === cmt);
                                if(comment.content.toLowerCase().includes(key) && (!isAdded)){
                                    tempArray.push(post);
                                    isAdded = true;
                                    break;
                                }
                            }
                            if (isAdded) break;
                        }
                    }
                }
            }
        setSortedPosts(tempArray);
        setSearchValue(e.target.value);
        setCurrentView("search-page");
    }

    return (
        <>
        <div id = "banner">
            <div className="banner-left">
                <a id="site-title" href="/">phreddit</a>
            </div>

            <div className="banner-center">
                <input
                id="search-box"
                type="text"
                placeholder="Search Phreddit..."
                value={searchValue}
                onChange={(prev)=>setSearchValue(prev.target.value)}
                onKeyDown={e => handleSeach(e)}
                />
            </div>

            <div className="banner-right">
                <button id={buttonId} onClick={handleClick}>Create Post</button>
            </div>
        </div>

        <hr className="banner-separator" />
        </>
    );
}