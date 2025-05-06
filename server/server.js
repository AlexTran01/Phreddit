// Run this script to launch the server.
// The server should run on localhost port 8000.
// This is where you should start writing server-side code for this application.
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt    = require('jsonwebtoken');
const authenticateJWT = require('./middleware/auth');

const User = require('./models/user');
const Community = require('./models/community');
const Post = require('./models/post');
const Comment = require('./models/comment');
const LinkFlair = require('./models/linkflair');

const app = express();
const PORT = process.env.PORT || 8000;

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

app.post("/createPost", authenticateJWT, async function(req, res) {
  console.log("Post request at /createPost");
  const { postInfo, linkFlairContent } = req.body;
  const userId = req.user.userId;

  const newPost = new Post({
    title: postInfo.title,
    content: postInfo.content,
    postedBy: userId,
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

app.post("/createCommunity", authenticateJWT, async (req, res) => {
  try {
    const { name, description, url } = req.body;

    const community = await Community.create({
      name,
      description,
      url,
      creator: req.user.userId 
    });

    return res.status(201).json(community);
  } catch (err) {
    console.error('Error creating community:', err);
    return res.status(400).json({ error: 'Error creating community' });
  }
});

app.post("/signup", async (req, res) => {
  try {
    const { firstName, lastName, username, email, password } = req.body;
    if (!firstName || !lastName || !username || !email || !password) {
      return res.status(400).json({ error: "All fields are required." });
    }

<<<<<<< HEAD
app.post("/signup", async function(req, res) {
  const userInfo = req.body;
  try{
    

  }catch(err){
    console.log(err);
  }
})
=======
    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      firstName,
      lastName,
      username,
      email,
      passwordHash
    });

    return res
      .status(201)
      .json({ id: newUser._id, username: newUser.username });
  }  catch (err) {
    console.error("Signup error:", err);
    if (err.code === 11000) {
      return res.status(409).json({ error: "Username or email already in use." });
    }

    return res.status(500).json({ error: err.message });
  }
});

app.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required.' });
    }

    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const token = jwt.sign(
      { userId: user._id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: '12h' }
    );

    res.json({ token, username: user.username });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  }
});
>>>>>>> 2976482cbd51791fa84ffde4219a54eef012db6e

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