import timeSince from "../utils/timeSince";
import '../stylesheets/profile-page.css'
import { useEffect, useState } from "react";
import { extractLink } from "../utils/extractLink";

export default function ProfilePage({user, posts, communities, comments, setCurrentView, setPostID, setCommentID, setCommunityID}){

    const [listChoice, setListChoice] = useState("communities");
    const [list, setList] = useState([]);
   
    useEffect(() => {
        if (user && user.communityIDs && communities) {
          setList(communities.filter(com => user.communityIDs.includes(com._id)));
        }
      }, [user, communities]);

     
    if (!user) {
        return <div>Loading profile...</div>;
    }

    let firstName = user.firstName.charAt(0).toUpperCase() + user.firstName.substring(1).toLowerCase();
    let lastName = user.lastName.charAt(0).toUpperCase() + user.lastName.substring(1).toLowerCase();

    const isAdmin = user.userIDs.length !== 0;

    // useEffect(handleCommunitiesClick,[]);
    // console.log("list", list);

    function handleCommunitiesClick(){
        setList(communities.filter(com =>(user.communityIDs.includes(com._id))))
        setListChoice("communities");
    }
    function handlePostsClick(){
        setList(posts.filter(post =>(user.postIDs.includes(post._id))))
        setListChoice("posts");
    }
    function handleCommentsClick(){
        setList(comments.filter(cmt=>(user.commentIDs.includes(cmt._id))));
        setListChoice("comments");
    }
    function handleUsersClicked(){
        // setList(users.filter(us=>(user.userIDs.includes(us._id))));
        setListChoice("users");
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

    function postClick(pID){
        setPostID(pID);
        setCurrentView("create-post");
    }

    function cmtClick(cmtID){
        setCommentID(cmtID);
        setCurrentView("create-comment");
    }

    function communityClick(communityID){
        setCommunityID(communityID);
        setCurrentView("create-community");
    }

    return (<>
        <div className="user-header-container">
            <h1 id="user-first-last-name">{firstName} {lastName}</h1>
            <p id="user-email">Email: {user.username}</p>
            <p id="user-reputation">Reputation: {user.karma}</p>
            <p id="user-memeber-since">Memeber since: {timeSince(user.createdAt)}</p>
        </div>
        <hr className="header-separator"/>
        <div className="user-content-container">
            <div className="list-choice">
                {listChoice === "communities" ? (<button className="clicked-button" onClick={handleCommunitiesClick}> Communities</button>) : (<button onClick={handleCommunitiesClick}> Communities</button>)}
                {listChoice === "posts" ? (<button className="clicked-button" onClick={handlePostsClick}> Posts</button>) : (<button onClick={handlePostsClick}> Posts</button>)}
                {listChoice === "comments" ? (<button className="clicked-button" onClick={handleCommentsClick}> Comments</button>) : (<button onClick={handleCommentsClick}> Comments</button>)}
                {/* if admin add user */}
                {isAdmin && (listChoice === "users" ? (<button className="clicked-button" onClick={handleUsersClicked}>Users</button>) : (<button onClick={handleUsersClicked}>Users</button>))}
            </div>

            <div className="element-list-container">

                {list.length === 0 && <img alt="Nothing is here :(" src="project-s25-ethan-alex-final-destination\images\im-so-empty.jpg"/>}
               
                {listChoice === "communities" && list.length !== 0 && <ul className="profile-community-list">
                        {list.map((com)=>(<li key={com.id} onClick={()=>communityClick(com.id)}>
                        <p className="profile-community-header">{com.name}</p>
                    </li>))}
                    </ul>}

                {listChoice === "posts" && list.length !== 0 && <ul className="profile-post-list">
                        {list.map((post)=>(<li key={post.id} onClick={()=>postClick(post.id)}>
                        <p className="profile-post-header">{post.title}</p>
                    </li>))}
                </ul>
                }

                {listChoice === "comments" && list.length !== 0 && <ul className="profile-comment-list">
                    {list.map((cmt)=>(<li key={cmt.id} onClick={()=>cmtClick(cmt.id)} >
                        <p className="user-comment-header">{posts.find(post => (cmt.parentPost.id === post.id)).title}</p>
                        <p>
                            {getContentWithLink(cmt.content).slice(0,20)}
                            {getContentWithLink(cmt.content).length>20 && '...'}
                        </p>
                    </li>))}
                </ul>}

                {listChoice === "users" && list.length !== 0 && <ul className="profile-user-list">
                    {list.map((user)=>(<li key={user.id}>
                        <p id="user-first-last-name">{user.firstName.charAt(0).toUpperCase() + user.firstName.substring(1).toLowerCase()} {user.lastName.charAt(0).toUpperCase() + user.lastName.substring(1).toLowerCase()}</p>
                        <p id="user-email">Email: {user.username}</p>
                        <p id="user-reputation">Reputation: {user.karma}</p>
                    </li>))}
                </ul>}
            </div>
        </div>
    </>)
}