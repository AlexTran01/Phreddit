// Run this script to launch the server.
// The server should run on localhost port 8000.
// This is where you should start writing server-side code for this application.
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const Post = require('./models/posts.js');
const LinkFlair = require('./models/linkflairs.js');
const Community = require('./models/communities.js');
const Comment = require('./models/comments.js');

const app = express();
const PORT = 8000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true}));

mongoose.connect('mongodb://127.0.0.1:27017/phreddit')  
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error: ', err));

app.get("/home", async function (req, res) {
  console.log("Get request received at '/home'");
  
  try{
    const ps = await Post.find();
    const lks = await LinkFlair.find();
    const comus = await Community.find();
    const comes = await Comment.find();
    

    res.status(200).json({
      posts : ps,
      linkFlairs : lks,
      communities : comus,
      comments : comes
    });

  }catch(e){
    console.log(e)
  }
});

app.post("/createPost", async function(req, res){
  console.log("Post request at /createPost");
  const { postInfo, linkFlairContent } = req.body;

  const newPost = new Post({
    title: postInfo.title,
    content: postInfo.content,
    postedBy: postInfo.postedBy,
    postedDate: new Date(postInfo.postedDate),
    commentIDs: [],
    views: 0,
    linkFlairID: undefined,
  });

  try {
    let flairDoc;

    if (linkFlairContent) {
      flairDoc = await LinkFlair.findOne({ content: linkFlairContent });

      if (!flairDoc) {
        flairDoc = new LinkFlair({ content: linkFlairContent });
        await flairDoc.save();
        console.log("LinkFlair created:");
      }

      newPost.linkFlairID = flairDoc._id;
    }

    await newPost.save();
    console.log("Post saved:");

    console.log(postInfo.communityID);

    await Community.findByIdAndUpdate(
      postInfo.communityID,
      { $push: { postIDs: newPost._id } }
    );
    console.log("Post ID added to Community");

    res.send(newPost.id);
    
  } catch (e) {
    console.error("Error during /createPost:", e);
    res.status(500).send("Server error");
  }
});

app.post("/updatePost", async function(req, res){
  const postInfo = req.body;
  try{
    const updatedPost = await Post.findByIdAndUpdate(postInfo._id, postInfo, {new: true, runValidators: true } );

    if(!updatedPost){
      return res.status(404).send("Post not found");
    }

    console.log("Post updated:");
    res.status(200).send(updatedPost._id.toString());

  }catch(err){
    console.error("Error updating post:", err);
    res.status(500).send("Server error");
  }
  
})

app.post("/createComment", async function(req, res){
  const {cmtInfo, pComment, post} = req.body;
  
  const newCmt = new Comment(cmtInfo);

  try{
    await newCmt.save();
    console.log("comment saved");

    // when the comment is for a post
    if(!pComment){
      const parentPost = await Post.findById(post._id);
      if (!parentPost) {
        return res.status(404).send("Post not found");
      }

      parentPost.commentIDs.push(newCmt._id);
      await parentPost.save();
      console.log("parent post updated");

    //when the comment is for another comment
    }else{
       const parentComment = await Comment.findById(pComment._id);
       if (!parentComment) {
         return res.status(404).send("Parent comment not found");
       }
 
       parentComment.commentIDs.push(newCmt._id);
       await parentComment.save();
       console.log("parent comment updated");
    }

    return res.status(200).send(newCmt._id);

  }catch(err){
    console.error("unable to create comment", err);
    return res.status(500).send("unable to save comment");
  }
})

app.post("/createCommunity", async function(req, res){
  const communityInfo = req.body;
  
  const newCommunity = new Community(communityInfo);
  
  try{
    await newCommunity.save();
    console.log("community saved");
    return res.status(200).send(newCommunity.id);
  } catch (e){
    return res.status(500).send(e);
  }
  

})

app.post("/signup", async function(req, res) {
  const userInfo = req.body;
  try{
    

  }catch(err){
    console.log(err);
  }
})

const server = app.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}...`);
  });

  process.on('SIGINT', () => {
    console.log("Shutting down server...");
    server.close(async () => {
      try {
        await mongoose.connection.close();
        console.log("Server closed. Database instance disconnected.");
        process.exit(0);
      } catch (err) {
        console.error("Error closing the database:", err);
        process.exit(1);
      }
    });
  });
