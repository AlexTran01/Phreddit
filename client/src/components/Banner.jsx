import '../stylesheets/banner.css';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import { withErrorHandling } from '../utils/errorHelpers';
import React, { useState } from 'react';

export default function Banner({currentView, setCurrentView, searchValue, setSearchValue, setSortedPosts, posts, comments, user, setUser, setViewUser, setError,}){

    const buttonId = currentView === "create-post" ? "create-post-btn-creation-view": "create-post-btn" ;
    const profileButtonID = currentView === "profile" ? "profile-button-clicked" : "profile-button";
    const navigate = useNavigate();

    function handleSeach(e) {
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
                                const comment = comments.find((c) => c._id === cmt);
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

<<<<<<< HEAD
    async function handleLogOut() {
        try{
            await axios.post("http://localhost:8000/appPage/logout",{}, {withCredentials: true});
            setCurrentView("home");
            setUser(null);
            navigate("/",{state: { toastMessage: "Logout successful"}});
=======
    const safeLogout = withErrorHandling(
        async () => {
            await axios.post(
            'http://localhost:8000/appPage/logout',
            {},
            { withCredentials: true }
        );
        setCurrentView('home');
        setUser(null);
        navigate('/', { state: { toastMessage: 'Logout successful' } });
    },
    setError,
    'Unable to log out. Please try again.'
  );
>>>>>>> c5d5458f4a633b20c809b36e05158c488365f2ae

    function handleClick() {
        if (currentView === 'create-post') return;
        setCurrentView('create-post');
    }

    function handleProfileClick() {
        setCurrentView('profile');
        setViewUser(null);
    }
   
    return (
        <>
        <div id = "banner">
            <div className="banner-left">
                <p id="site-title" onClick={() => (user ? safeLogout() : navigate('/'))}>phreddit</p>
            </div>
            
            <ToastContainer pauseOnHover={false} autoClose={2000} position="top-right"/>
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
                {user ? (<>
                            <button id={buttonId} onClick={handleClick}>Create Post</button>
                            <button id="log-out-button" onClick={() => safeLogout()}>Log out</button>
                            <button className='button' id={profileButtonID} onClick={handleProfileClick}>{user.firstName.charAt(0).toUpperCase() + user.firstName.substring(1).toLowerCase()}</button>
                        </>)
                      : (<>
                            <button id="create-post-btn-guest-view">Create Post</button>
                            <button className='button'id="log-out-button-guest-view">Log out</button>
                            <button className='button' id="profile-button-guest-view">guest</button>
                      </>)}
            </div>
        </div>

        <hr className="banner-separator" />
        </>
    );
}