import timeSince from "../utils/timeSince";
import '../stylesheets/profile-page.css'
import { useEffect, useState } from "react";

export default function ProfilePage({user, posts, communities, comments}){

    const [listChoice, setListChoice] = useState("communities");
    const [list, setList] = useState(communities.filter(com =>(user.communityIDs.includes(com._id))));
    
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
        setListChoice("users");
    }



    console.log(list);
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
                {listChoice === "communities" && list.map((com)=>(<li key={com.id} >
                    <p>{com.name}</p>
                </li>))}

                {listChoice === "posts" && list.map((post)=>(<li key={post.id}>
                    <p>{post.title}</p>
                </li>))
                }

                {listChoice === "comments" && list.map((cmt)=>(<li>
                    <p>{posts.find(post => (cmt.parentPost.id === post.id))}</p>
                </li>))}

            </div>

        </div>
    </>)
}