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

function AppPage() {

  
  const [error, setError] = useState(null);

  const [user, setUser] = useState(null);
  const [viewUser, setViewUser] = useState(null);
  const userCommunityIds = user?.communityIDs || [];
  const [posts, setPosts] = useState([]);
  const [comments, setComments] = useState([]);
  const [linkFlairs, setLinkFlairs] = useState([]);
  const [communities, setCommunities] = useState([]);

  const [postID, setPostID] = useState(null);
  const [communityID, setCommunityID] = useState(null);
  const [commentID, setCommentID] = useState(null);

  const [currentView, setCurrentView] = useState('home');
  const [currentCommunityId, setCurrentCommunityId] = useState(null);
  const [searchValue, setSearchValue] = useState("");
  const [commentPost, setCommentPost] = useState(null);
  const [comment, setComment] = useState(null);
  const [searchPosts,setSearchPosts] = useState([]);
  

  // === initial data+user load ===
  useEffect(() => {
    axios.get('http://localhost:8000/appPage/home', {withCredentials: true})
    .then(res => {
      if(res.data){
        setPosts(res.data.posts);
        setComments(res.data.comments);
        setLinkFlairs(res.data.linkFlairs);
        setCommunities(res.data.communities);
      }
    })
    .catch(err => {
      console.error("Failed loading home data:", err);
      setError("Unable to load application data. Please try again.");
    });
    //get user
    axios.get('http://localhost:8000/appPage/me', {withCredentials:true})
    .then(res => setUser(res.data))
    .catch(err => {
      console.error("Failed loading user profile", err);
      setError("Unable to load your profile. Please sign in again.");
    });
  },[]);

  // === refresh on view change ===
  useEffect(() => {
    async function fetchData() {
      await renewData();
      await renewUserData();
    }
    fetchData();
  }, [currentView]);

  async function renewData(){
    try{
      console.log("renewData is called")
      const res = await axios.get('http://localhost:8000/appPage/home', {withCredentials:true})
      if(res.data){
        setPosts(res.data.posts);
        setComments(res.data.comments);
        setLinkFlairs(res.data.linkFlairs);
        setCommunities(res.data.communities);
      }
    }catch(err){
      console.error("RenewData failed:", err);
      setError("Network error. Please try again later.");
    }
  }

  async function renewUserData() {
    try {
      const res = await axios.get('http://localhost:8000/appPage/me', { withCredentials: true });
      setUser(res.data);
    } catch (err) {
      console.error("RenewUserData failed:", err);
      setError("Network error. Please sign in again.");
    }
  }

  // === helper: find post + increment view count ===
  function findPostbyID(pid){
    return posts.find(p => p._id === pid)
  }

  async function onPostClick(pid){
    const p = findPostbyID(pid); 
    if (!p) {
      setError("Selected post not found.");
      return;
    }
    p.views += 1;
    try{

      const res = await axios.post('http://localhost:8000/updatePost', p, { withCredentials: true });
      setPostID(p._id);
      setCurrentView('post');

    } catch (err){
      console.error("Failed to update view count:", err);
      setError("Could not record post view. Please try again.");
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
  
  // === ERROR SCREEN short-circuit ===
  if (error) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <h1>Oops!</h1>
        <p>{error}</p>
        <button onClick={() => window.location.href = '/'}>Back to Welcome</button>
      </div>
    );
  }

  // === RENDER ===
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
          />
        }

        {/* New Post Page */}
        {currentView === 'create-post' && (
          <NewPostPage
            communities = {communities}
            linkFlairs={linkFlairs}
            onDone={async (createdPost) => {
              try {
                await renewData();
                setCurrentView('home');
              } catch (e) {
                console.log("Failed to renew data");
              }
            }}
            postID={postID}
          />
        )}

        {/* CommunityPage */}
        {currentView === 'community' && (
          <CommunityPage
            community = {communities.find(c => c._id === currentCommunityId)}
            posts = {posts}
            comments = {comments}
            linkFlairs = {linkFlairs}
            user = {user}
            onPostClick={pID => onPostClick(pID)}
            renewData={renewData}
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
            isGuest={user == null}
            user={user}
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
            onDone={() => {renewData(); setCurrentView("post");}}
            commentID={commentID}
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
          user={user}
          onCreate={async ()=>{ await renewData(); await renewUserData(); setCurrentView("community")}}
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