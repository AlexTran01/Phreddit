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
  
  useEffect(() => {

    //get data
    axios.get('http://localhost:8000/appPage/home')
    .then(res => {
      // console.log(res.data);
      if(res.data){
        setPosts(res.data.posts);
        setComments(res.data.comments);
        setLinkFlairs(res.data.linkFlairs);
        setCommunities(res.data.communities);
        setUsers(res.data.users);
        // console.log(res.data.users);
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
      // setPostID(null);
      // setCommunityID(null);
      // setCommentID(null);
      await renewData();
      await renewUserData();
    }
    fetchData();
  }, [currentView]);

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
  
  // console.log(user);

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