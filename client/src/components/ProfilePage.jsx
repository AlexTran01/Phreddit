import timeSince from "../utils/timeSince";
import '../stylesheets/profile-page.css'
import { useEffect, useState } from "react";
import { extractLink } from "../utils/extractLink";
import axios from "axios";
import { toast } from "react-toastify";

export default function ProfilePage({user, posts, communities, comments, setCurrentView, setPostID, setCommentID, setCommunityID, viewUser, setViewUser}){

    const [listChoice, setListChoice] = useState("");
    const [list, setList] = useState([]);
   
    useEffect(() => {
        setListChoice("");
      }, []);

     
    if(viewUser){
        user = viewUser;
    }

    let firstName = user.firstName.charAt(0).toUpperCase() + user.firstName.substring(1).toLowerCase();
    let lastName = user.lastName.charAt(0).toUpperCase() + user.lastName.substring(1).toLowerCase();

    const isAdmin = user.userIDs.length !== 0;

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

    async function handleUsersClicked(){

        try{
            const res = await axios.get('http://localhost:8000/appPage/getUsers', {withCredentials: true});
            if(res.data.users){
                setList(res.data.users);
            }
            
        }catch(e){
            console.log(e);
            toast.error(e.response?.data?.error || "unknown error" );
        }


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

    function userClick(user){
        setListChoice("");
        setCurrentView("profile");
        setViewUser(user);
    }

    function communityClick(communityID){
        // setListChoice("communities");
        setCommunityID(communityID);
        setCurrentView("create-community");
    }

    async function handleDeleteUser(user){
        try{
            const res = await axios.post("http://localhost:8000/appPage/deleteUser");
            if(res.data){
                toast.success(res.data)
                setCurrentView("profile")
            }else 
                return toast.error(res.data);
        }catch(e){
            toast.error(e.response?.data?.message || "unknown error")
        }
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

                {list.length === 0 && listChoice !=="" && <img alt="Nothing is here :(" src="project-s25-ethan-alex-final-destination\images\im-so-empty.jpg"/>}

                
               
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
                    {list.map((user)=>(<li key={user.id} onClick={()=>(userClick(user))}>
                        <div className="user-information-container">
                            <p id="user-first-last-name" className="user-comment-header">{user.firstName.charAt(0).toUpperCase() + user.firstName.substring(1).toLowerCase()} {user.lastName.charAt(0).toUpperCase() + user.lastName.substring(1).toLowerCase()}</p>
                            <p id="user-email">Email: {user.username}</p>
                            <p id="user-reputation">Reputation: {user.karma}</p>
                        </div>
                        <button className="button delete-user-button" onClick={()=>handleDeleteUser(user)}>Delete</button>
                    </li>))}
                </ul>}
            </div>
        </div>
    </>)
}