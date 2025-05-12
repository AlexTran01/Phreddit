// ************** THIS IS YOUR APP'S ENTRY POINT. CHANGE THIS FILE AS NEEDED. **************
// ************** DEFINE YOUR REACT COMPONENTS in ./components directory **************
import './stylesheets/App.css';

import axios from 'axios';
import React, { useEffect, useState } from 'react';
import Banner from './components/Banner.jsx';
import NavBar from './components/NavBar.jsx';
import HomePage from './components/HomePage';
import CommunityPage from './components/CommunityPage';
import { SearchPage } from './components/searchPage.jsx';
import { PostPage } from './components/PostPage.jsx';
import { CommentPage } from './components/CommentPage.jsx';
import { CreateCommunityPage } from './components/CreateCommunityPage.jsx';
import NewPostPage from './components/NewPostPage.jsx';
import ProfilePage from './components/ProfilePage.jsx';
import { withErrorHandling } from './utils/errorHelpers';
import { useLocation } from "react-router-dom";

function AppPage() {

  const { state } = useLocation();
  const isUser = state?.isUser ?? true;  
  const [error, setError] = useState(null);

  const [user, setUser] = useState(null);
  const [viewUser, setViewUser] = useState(null);
  const userCommunityIds = user?.communityIDs || [];
  const [posts, setPosts] = useState([]);
  const [comments, setComments] = useState([]);
  const [linkFlairs, setLinkFlairs] = useState([]);
  const [communities, setCommunities] = useState([]);
  const [users, setUsers] = useState([]);

  const [postID, setPostID] = useState(null);
  const [communityID, setCommunityID] = useState(null);
  const [commentID, setCommentID] = useState(null);

  const [currentView, setCurrentView] = useState('home');
  const [currentCommunityId, setCurrentCommunityId] = useState(null);
  const [searchValue, setSearchValue] = useState("");
  const [commentPost, setCommentPost] = useState(null);
  const [comment, setComment] = useState(null);
  const [searchPosts,setSearchPosts] = useState([]);
  
<<<<<<< HEAD
  useEffect(() => {

    //get data
    axios.get('http://localhost:8000/appPage/home')
    .then(res => {
      if(res.data){
        setPosts(res.data.posts);
        setComments(res.data.comments);
        setLinkFlairs(res.data.linkFlairs);
        setCommunities(res.data.communities);
        setUsers(res.data.users);
        console.log("general data is obtained")
      }
    })
    .catch(err => {console.log(err);});

    //get user
    axios.get('http://localhost:8000/appPage/me', {withCredentials:true})
    .then(res => {console.log(res.data);setUser(res.data)})
    .catch(err => console.log(err))

  },[]);

  useEffect(() => {
    async function fetchData() {
      await renewData();
      await renewUserData();
=======

  useEffect(() => {
    (async () => {
      try {
        const { data } = await axios.get(
          "http://localhost:8000/appPage/home",
          { withCredentials: true }
        );
        setPosts(data.posts);
        setComments(data.comments);
        setLinkFlairs(data.linkFlairs);
        setCommunities(data.communities);
        setUsers(data.users);
      } catch (err) {
        const status = err.response?.status;
        if (status === 401 || status === 403) return;
        setError("Failed to load initial data.");
>>>>>>> c5d5458f4a633b20c809b36e05158c488365f2ae
    }
  })();
    
  if (isUser) {
    (async () => {
      try {
        const { data } = await axios.get(
          "http://localhost:8000/appPage/me",
          { withCredentials: true }
        );
        setUser(data);
      } catch (err) {
        const status = err.response?.status;
        if (status === 401 || status === 403) {
          setUser(null);
        } else {
          setError("Failed to load your profile.");
        }
      }
    })();
  } else {
    setUser(null);
  }
}, []);

  useEffect(() => {
    safeRenewData();
    if (isUser) {
    safeRenewUserData();
  }
}, [currentView]);

  if (error) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <h1>Oops!!</h1>
        <p>{error}</p>
        <button onClick={() => (window.location.href = '/')}>
          Back to Welcome
        </button>
      </div>
    );
  }

  async function renewData(){
    try{
      console.log("renewData is called")
      const res = await axios.get('http://localhost:8000/appPage/home')
      if(res.data){
        setPosts(res.data.posts);
        setComments(res.data.comments);
        setLinkFlairs(res.data.linkFlairs);
        setCommunities(res.data.communities);
        setUsers(res.data.users);
      }
    }catch(e){
      console.log(e);
    }
  }

  async function renewUserData() {
    try {
      const res = await axios.get('http://localhost:8000/appPage/me', { withCredentials: true });
      setUser(res.data);
    } catch (err) {
      console.log(err);
    }
  }

  function findPostbyID(pid){
    return posts.find(p => p._id.toString() === pid.toString())
  }

  async function onPostClick(pid){
    const p = findPostbyID(pid); 
    if (!p) {
      console.error("no post for", pid);
      return;
    }
    p.views += 1;
    try{
      const res = await axios.post('http://localhost:8000/updatePost', p, {withCredentials: true});
      console.log("postView incremented:", res.data);
      setPostID(p._id);
      setCurrentView('post');

    } catch (e){
      console.log("unable to update view")
    }
  }
  
  async function returnToHome(){
    await renewData();
    setCurrentView('home'); 
    setComment(null); 
    setCommentPost(null); 
    setSearchValue("");
    setCommunityID(null);
    setCommentID(null);
    setPostID(null);
  }
  
  const safeRenewData = withErrorHandling(
    renewData,
    setError,
    'Unable to reload data. Please try again.'
  );

  const safeRenewUserData = withErrorHandling(
    renewUserData,
    setError,
    'Unable to reload your profile. Please sign in again.'
  );

  const safeOnPostClick = withErrorHandling(
    onPostClick,
    setError,
    'Could not open post. Please try again.'
  );

  const safeReturnToHome = withErrorHandling(
    returnToHome,
    setError,
    'Could not return home. Please retry.'
  );

  return (
    <>
      <Banner
        currentView={currentView} 
        searchValue = {searchValue}
        posts={posts}
        comments={comments}
        user={user}
        setSearchValue={setSearchValue}
        setSortedPosts={setSearchPosts}
        setCurrentView = {setCurrentView}
        setUser={setUser}
        renewData={renewData}
        setViewUser={setViewUser}
        setError={setError}
      />

      <div className="content-wrapper">
        <NavBar
          communities={communities}
          currentView={currentView}
          currentCommunityId={currentCommunityId}
          user={user}
          onHomeClick={returnToHome}
          onCreateCommunityClick={() => setCurrentView('create-community')}
          onCommunityClick={_id => {setCurrentCommunityId(_id);console.log("communityId:", _id); setCurrentView('community'); }}
          setError={setError}
        />
        <main id="main-content">
        
        {/* HomePage */}
        {currentView === 'home' && 
          <HomePage 
            posts={posts}
            communities={communities} 
            linkFlairs={linkFlairs}
            comments={comments}
            onPostClick={pID => onPostClick(pID)}
            user = {user}
            users={users}
            setError={setError}
          />
        }

        {/* New Post Page */}
        {currentView === 'create-post' && (
          <NewPostPage
            communities = {communities}
            linkFlairs={linkFlairs}
            posts={posts}
            onDone={async (createdPost) => {
              try {
                await renewData();
                setCurrentView('home');
              } catch (e) {
                console.log("Failed to renew data");
              }
            }}
            postID={postID}
            setCurrentView={setCurrentView}
            user={user}
            setError={setError}
          />
        )}

        {/* CommunityPage */}
        {currentView === 'community' && (
          <CommunityPage
            community = {communities.find(c => c._id.toString() === currentCommunityId)}
            posts = {posts}
            comments = {comments}
            linkFlairs = {linkFlairs}
            user = {user}
            onPostClick={pID => onPostClick(pID)}
            renewData={renewData}
            users={users}
            setCurrentView={setCurrentView}
            setError={setError}
          />
        )}

        {/* searchPage */}
        {currentView === "search-page" && (
          <SearchPage
            keyWord={searchValue}
            posts ={posts}
            comments={comments}
            communities={communities}
            linkFlairs={linkFlairs}
            onPostClick={pID => onPostClick(pID)}
            setSortedPosts={setSearchPosts}
            sortedPosts={searchPosts}
            userCommunityIds={userCommunityIds}
            users = {users}
            setError={setError}
          />
        )}

        {/* postPage */}
        {currentView === "post" && (
          <PostPage 
            post={findPostbyID(postID)}
            communities={communities}
            linkFlairs={linkFlairs}
            comments={comments}
            setCurrentView={setCurrentView}
            setCommentPost={setCommentPost}
            setComment={setComment}
            users={users}
            isGuest={user == null}
            user={user}
            setError={setError}
            >
          </PostPage>
        )}

        {/* NewCommentPage */}
        {currentView === 'new-comment-page' && (
          <CommentPage 
            post={commentPost} 
            pComment={comment}
            linkFlairs={linkFlairs}
            comments={comments}
            communities={communities}
            setCurrentView={setCurrentView}
            setCommentPost={setCommentPost}
            setComment={setComment}
            onDone={async () => {
              await renewData();
              setCurrentView("post"); 
              setCommentID(null);
              if(commentID){
                setPostID(comments.find(com => com._id.toString() === commentID.toString()).parentPost)
              }
            }}
            commentID={commentID}
            setPostID={setPostID}
            setCommentID={setCommentID}
            setError={setError}
            />
        )}

        {/* newCommunityPage */}
        {currentView === "create-community" && (
          <CreateCommunityPage
          communities ={communities} 
          setCommunities ={setCommunities} 
          setCurrentView ={setCurrentView} 
          setCurrentCommunityId ={setCurrentCommunityId}
          communityID={communityID}
          setCommunityID={setCommunityID}
          onCreate={async () => {
            await renewData();
            setCurrentView("community"); 
            setCommunityID(null);
          }}
          user={user}
          setError={setError}
          />
        )}

        {/* profilePage */}
        {currentView === "profile" && (
          <ProfilePage 
            user={user}
            posts ={posts}
            comments={comments}
            communities={communities}
            setCurrentView={setCurrentView}
            setCommentID={setCommentID}
            setCommunityID={setCommunityID}
            setPostID={setPostID}
            viewUser={viewUser}
            setViewUser={setViewUser}
          />
        )}

        </main>
      </div>
    </>
  );
}

export default AppPage;