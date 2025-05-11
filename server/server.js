// Run this script to launch the server.
// The server should run on localhost port 8000.
// This is where you should start writing server-side code for this application.
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt    = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const authenticateJWT = require('./middleware/auth');

const User = require('./models/user');
const Community = require('./models/community');
const Post = require('./models/post');
const Comment = require('./models/comment');
const LinkFlair = require('./models/linkflair');

const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors({
  origin: 'http://localhost:3000',credentials: true             
}));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true}));


mongoose.connect('mongodb://127.0.0.1:27017/phreddit')  
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error: ', err));

app.get("/appPage/home", async function (req, res) {
  console.log("/appPageHome/home is called")
  try{
    const posts = await Post.find();
    const links = await LinkFlair.find();
    const communities = await Community.find();
    const comments = await Comment.find();
    
    res.status(200).json({
      posts : posts,
      linkFlairs : links,
      communities : communities,
      comments : comments,
    });

  }catch(e){
    console.log(e)
  }
});

app.get("/appPage/me", authenticateJWT ,async function (req, res) {
  console.log("/appPage/me is called")
  const userId = req.userId;
  try{
    const userData = await User.findOne({_id: userId});

    if(!userData){
      return res.status(404).json({ error: 'No user.' });
    }

    console.log("obtained user data");
    res.status(200).json(userData);

  } catch (error){
    res.status(500).json({ error: 'Internal server error.' });
  }
})

app.post("/appPage/logout", authenticateJWT, async function(req, res) {
  console.log("/appPage/logout is called");

  try{

    res.clearCookie('token',{
      httpOnly: true,
      sameSite: 'Lax', 
      secure: false,   
    });

    return res.status(200).json({ message: 'Logged out successfully' });

  }catch (err){
    console.log(err);
    return res.status(500).json({ error: 'Logout failed' });
  }
  

});

app.get("/appPage/getUsers", authenticateJWT, async function(req, res){
  console.log("getuser is called");
  const userId = req.userId;
  try{
    const admin = await User.findOne({_id: userId});

    if(!admin){
      return res.status(404).json({message: "no admin found"});
    } 

    if(admin.role === "admin"){
      const users = await User.find(); 
      return res.status(200).json({users: users});
    }else 
      return res.status(500).json({message: "user is not admin"});

  }catch(e){
    console.log(e)
    return res.status(500).json({message: e.message});
  }

})

app.post("/appPage/getUsers", authenticateJWT, async function(req, res){
  try{
    const res = await User.deleteOne({_id: req.userId})

  }catch(e){
    return res.status(500).json({message: "unable to delete user."});
  }
})

app.post("/createPost", authenticateJWT, async function(req, res) {

  const { postInfo, linkFlairContent } = req.body;

  const userId = req.userId;
console.log("⏺️  Received /createPost body:", req.body);
console.log("⏺️  req.user:", req.userId);

  const newPost = new Post({
    communityID: postInfo.communityID, 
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
      }

      newPost.linkFlairID = flairDoc._id;
    }

    await newPost.save();

    console.log("— adding post to community:", postInfo.communityID);

    await Community.findByIdAndUpdate(
      postInfo.communityID,
      { $push: { postIDs: newPost._id } }
    );

    res.send(newPost._id);
    
  } catch (e) {
    console.error("Error during /createPost:", e);
    res.status(500).send("Server error", e.message);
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
    const { name, description } = req.body;

    const user = await User.findOne({_id: req.userId});

    if(!user){
      return res.status(404).json({error: "user not found"});
    }

    const community = await Community.create({
      name: name,
      description: description,
      creator: req.userId,
      members:[req.userId],
    });

    user.communityIDs.push(community);
    await user.save()

    return res.status(201).json(community);

  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: "Name already in use." });
    }
    
    return res.status(500).json({ error: err.message });
  }
});

app.post("/posts/:id/vote", authenticateJWT, async (req, res) => {
  const { vote } = req.body;         
  const userId = req.userId;    
  const postId = req.params.id;      

  try {
    const [user, post] = await Promise.all([
      User.findById(userId),
      Post.findById(postId)
    ]);
    if (!user || !post) {
      return res.status(404).json({ error: "User or post not found" });
    }

    if (user.karma < 50) {
      return res.status(403).json({ error: "Must have rep ≥ 50 to vote" });
    }

    post.voters = post.voters || [];
    if (post.voters.includes(userId)) {
      return res.status(403).json({ error: "Already voted on this post" });
    }

    if (vote === "up") {
      post.positiveVoteCount++;
      user.karma += 5;           
    } else if (vote === "down") {
      post.negativeVoteCount++;
      user.karma -= 10;          
    } else {
      return res.status(400).json({ error: "Vote must be 'up' or 'down'" });
    }

    post.voters.push(userId);

    await Promise.all([post.save(), user.save()]);

    return res.json({
      votes: post.positiveVoteCount - post.negativeVoteCount,
      newReputation: user.karma
    });

  } catch (err) {
    console.error("Vote error:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

app.post('/comments/:id/vote', authenticateJWT, async (req, res) => {
  const commentId = req.params.id;
  const { vote }  = req.body;            
  const voterId   = req.userId;

  try {
    const [voter, comment] = await Promise.all([
      User.findById(voterId),
      Comment.findById(commentId).populate('commentedBy')  
    ]);
    if (!voter || !comment) return res.status(404).send('Not found');

    if (voter.karma < 50) return res.status(403).send('Reputation >= 50 required');

    if (comment.voters.includes(voterId)) return res.status(403).send('Already voted');

    if (vote === 'up') {
      comment.positiveVoteCount++;
      comment.commentedBy.karma += 5;
    } else if (vote === 'down') {
      comment.negativeVoteCount++;
      comment.commentedBy.karma -= 10;
    } else {
      return res.status(400).send('vote must be "up" or "down"');
    }

    comment.voters.push(voterId);
    await Promise.all([comment.save(), comment.commentedBy.save()]);

    const netVotes = comment.positiveVoteCount - comment.negativeVoteCount;
    res.json({ votes: netVotes, newKarma: comment.commentedBy.karma });

  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

app.post("/signup", async (req, res) => {
  console.log(req.body)
  try {

    const { firstName, lastName, username, password } = req.body;

    if (!firstName || !lastName || !username || !password) {
      return res.status(400).json({ error: "All fields are required." });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      firstName: firstName,
      lastName: lastName,
      username: username,
      passwordHash: passwordHash,
    });

    const admin = await User.findOne({username: "main@gmail.com"});
    admin.userIDs.push(newUser._id);
    await admin.save();

    return res
      .status(201)
      .json({ id: newUser._id, username: newUser.username });

  }  catch (err) {
    console.error("Signup error:", err);
    if (err.code === 11000) {
      return res.status(409).json({ error: "Email already in use." });
    }

    return res.status(500).json({ error: err.message });
  }
});

app.post('/login', async (req, res) => {
  try {
    // console.log(req.body)
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required.' });
    }

    const user = await User.findOne({ username });
    // console.log(user);

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    console.log(match);

    if (!match) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const token = jwt.sign(
      {userId: user._id},
      process.env.JWT_SECRET,
      {expiresIn: '12h' }
    );

    res.cookie('token', token, {
      httpOnly: true,
      // For development, set sameSite to 'Lax' or 'Strict' and avoid 'secure: true'
      sameSite: 'Lax', // or 'Strict'
      maxAge: 12 * 60 * 60 * 1000, // 12 hours
      // Avoid using 'secure: true' for local development unless you're using https
      secure: false // Only set 'secure: true' if you're using https in development or production
    }).status(200).json({
      username: user.username
    });
    
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal server error.' });

  }
});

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