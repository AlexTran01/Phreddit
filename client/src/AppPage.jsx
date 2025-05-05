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

function AppPage() {

  const [posts, setPosts] = useState([]);
  const [comments, setComments] = useState([]);
  const [linkFlairs, setLinkFlairs] = useState([]);
  const [communities, setCommunities] = useState([]);

  const [postID, setPostID] = useState(null);
  const [currentView, setCurrentView] = useState('home');
  const [currentCommunityId, setCurrentCommunityId] = useState(null);
  const [searchValue, setSearchValue] = useState("");
  const [commentPost, setCommentPost] = useState(null);
  const [comment, setComment] = useState(null);
  const [searchPosts,setSearchPosts] = useState([]);
  
  useEffect(() => {
    axios.get('http://localhost:8000/home')
    .then(res => {console.log(res.data);
      if(res.data){
        setPosts(res.data.posts);
        setComments(res.data.comments);
        setLinkFlairs(res.data.linkFlairs);
        setCommunities(res.data.communities);
      }
    })
    .catch(err => {console.log(err);});
  },[]);

  async function renewData(){
    try{
      const res = await axios.get('http://localhost:8000/home')
      if(res.data){
        setPosts(res.data.posts);
        setComments(res.data.comments);
        setLinkFlairs(res.data.linkFlairs);
        setCommunities(res.data.communities);
      }
    }catch(e){
      console.log(e);
    }

  }

  function findPostbyID(pid){
    return posts.find(p => p.id === pid)
  }

  async function onPostClick(pid){
    const p = findPostbyID(pid); 
    
    p.views += 1;
    try{

      const res = await axios.post('http://localhost:8000/updatePost', p);
      console.log("postView incremented:", res.data);
      setPostID(p.id);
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
  }
  

  return (
    <>
      <Banner
        currentView={currentView} 
        setCurrentView = {setCurrentView}
        searchValue = {searchValue}
        setSearchValue={setSearchValue}
        setSortedPosts={setSearchPosts}
        posts={posts}
        comments={comments}
      />
      <div className="content-wrapper">
        <NavBar
          communities={communities}
          currentView={currentView}
          currentCommunityId={currentCommunityId}
          onHomeClick={returnToHome}
          onCreateCommunityClick={() => setCurrentView('create-community')}
          onCommunityClick={id => {setCurrentCommunityId(id);console.log("communityId:", id); setCurrentView('community'); }}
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
          />
        }

        {/* New Post Page */}
        {currentView === 'create-post' && (
          <NewPostPage
            communities = {communities}
            linkFlairs={linkFlairs}
            onDone={async () => {
              try {
                await renewData();
                setCurrentView('home');
              } catch (e) {
                console.log("Failed to renew data");
              }
            }}
          />
        )}

        {/* CommunityPage */}
        {currentView === 'community' && (
          <CommunityPage
            community = {communities.find(c => c.id === currentCommunityId)}
            posts = {posts}
            comments = {comments}
            linkFlairs = {linkFlairs}
            onPostClick={pID => onPostClick(pID)}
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
            onDone={async () => {await renewData(); setCurrentView("post");}}
            />
        )}

        {/* newCommunityPage */}
        {currentView === "create-community" && (
          <CreateCommunityPage
          communities ={communities} 
          setCommunities ={setCommunities} 
          setCurrentView ={setCurrentView} 
          setCurrentCommunityId ={setCurrentCommunityId}
          />
        )}

        </main>
      </div>
    </>
  );
}

export default AppPage;