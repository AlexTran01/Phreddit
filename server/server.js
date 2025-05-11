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
    const users = await User.find({} , {_id:true, firstName: true, lastName:true})
    
    res.status(200).json({
      posts : posts,
      linkFlairs : links,
      communities : communities,
      comments : comments,
      users: users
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
  // console.log(userId);
  try{
    const admin = await User.findOne({_id: userId});
    // console.log(admin);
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

app.post("/appPage/deleteUser", authenticateJWT, async function(req, res){
  try{
    console.log("delete user is called")
    // console.log(req.userId)
    const admin = await User.findOne({_id: req.userId});

    if (admin.role === "admin"){
      console.log("admin verified");
      const deleteUser = await User.findOne({_id: req.body._id});
      // console.log("deleteUser", deleteUser);

      //update Community:
      for( const comID of deleteUser.communityIDs ){
        const community = await Community.findOne({_id: comID});
        // console.log("communit", community);
        // if(community.creator.toString() === deleteUser._id.toString()){
        //   community.creator = null;
        // }
        community.memberCount = community.memberCount - 1;
        community.members = community.members.filter(mem=>mem.toString() !== deleteUser._id.toString());
        await community.save();
      }

      //delete Comment:
      for(const commentID of deleteUser.commentIDs){
        // console.log("commentID:", commentID);
        const comment = await Comment.findOne({_id: commentID});
        // console.log(comment);
        await deleteComment(comment);
      }

      //delete POsts:
      for(const postID of deleteUser.postIDs){
        const post = await Post.findOne({_id: postID});
        await deletePost(post);
      }

      await User.deleteOne({_id: deleteUser._id});
      
      admin.userIDs = admin.userIDs.filter(id => id.toString() !== deleteUser._id.toString());
      await admin.save();
      console.log("end!!!");

      return res.status(200).json({message: "User deleted"})
    }else 

    return res.status(500).json({message: "Not admin"});
   
  }catch(e){
    console.log(e);
    return res.status(500).json({message: "unable to delete user."});
  }
})

app.post("/appPage/deletePost", authenticateJWT, async function(req,res){
  console.log("deletePost called");
  try{
    const post = req.body.post;
    console.log(post);
    await deletePost(post);
    return res.status(200).json({message: "post deleted"});

  }catch(e){
    console.log(e);
    return res.status(500).json({message: "unable to deletePost"});
  }
  
})

//delete Post call.
async function deletePost(post){
  console.log("post:", post);

  //update Community:
  console.log("post.communityID:",post.communityID )
  const community = await Community.findOne({_id: post.communityID});
  console.log(community);
  community.postIDs = community.postIDs.filter(id => id.toString() !== post._id.toString());
  await community.save(); 

  //delete comment
  for(const commentID of post.commentIDs){
    const comment = await Comment.findOne({_id: commentID});
    await deleteComment(comment);
  }

  await Post.deleteOne({_id: post._id});
}

//delete Comment:
async function deleteComment(comment){
  if (!comment) {
    return;
  }

  //updatePost:
  if(comment.parentPost){
    const parentPost = await Post.findOne({_id: comment.parentPost});
    parentPost.commentIDs = parentPost.commentIDs.filter(id => id.toString() !== comment._id.toString());
    await parentPost.save();
  }

  //update creator: 
  const creator = await User.findOne({_id: comment.commentedBy});
  creator.commentIDs = creator.commentIDs.filter(id => id.toString() !== comment._id.toString());
  await creator.save();

  //delete Comment:
  for(const commentID of comment.commentIDs){
    const comment = await Comment.findOne({_id: commentID});
    await deleteComment(comment);
  }

  await Comment.deleteOne({_id: comment._id});

}

app.post("/createPost", authenticateJWT, async function(req, res) {
  const { postInfo, linkFlairContent } = req.body;
  const userId = req.userId;

  console.log("⏺️  Received /createPost body:", req.body);

  try {
    let flairDoc = null;

    if (linkFlairContent) {
      // Check if it's a string content, not an ObjectId
      flairDoc = await LinkFlair.findOne({ content: linkFlairContent });
      if (!flairDoc) {
        flairDoc = new LinkFlair({ content: linkFlairContent });
        await flairDoc.save();
      }
    }

    const linkFlairID = flairDoc ? flairDoc._id : undefined;

    if (postInfo._id) {
      //  Updating an existing post
      const updatedPost = await Post.findByIdAndUpdate(
        postInfo._id,
        {
          ...postInfo,
          linkFlairID
        },
        { new: true, runValidators: true }
      );

      if (!updatedPost) return res.status(404).send("Post not found");

      return res.status(200).send(updatedPost._id.toString());
    } else {
      //  Creating a new post
      const newPost = new Post({
        communityID: postInfo.communityID,
        title: postInfo.title,
        content: postInfo.content,
        postedBy: userId,
        postedDate: new Date(postInfo.postedDate),
        commentIDs: [],
        views: 0,
        linkFlairID
      });

      await newPost.save();

      //  Add post to user
      await User.findByIdAndUpdate(
        userId,
        { $push: { postIDs: newPost._id } }
      );
    
      //  Add post to community
      await Community.findByIdAndUpdate(
        postInfo.communityID,
        { $push: { postIDs: newPost._id } }
      );
    
      return res.send(newPost._id);
    }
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

app.post("/createComment", authenticateJWT, async function(req, res) {
  const { cmtInfo, pComment, post } = req.body;
  const userId = req.userId;

  try {
    let newCmt;

    // UPDATE EXISTING COMMENT
    if (cmtInfo._id) {
      newCmt = await Comment.findByIdAndUpdate(
        cmtInfo._id,
        { content: cmtInfo.content, commentedDate: new Date() },
        { new: true, runValidators: true }
      );

      if (!newCmt) {
        return res.status(404).send("Comment not found");
      }

      console.log("comment updated");
      return res.status(200).send(newCmt._id);
    }

    // CREATE NEW COMMENT
    newCmt = new Comment({
      ...cmtInfo,
      commentedBy: userId
    });

    let parentPost;

    if (!pComment) {
      parentPost = await Post.findById(post._id);
      if (!parentPost) return res.status(404).send("Post not found");

      newCmt.parentPost = parentPost._id;
      await newCmt.save();

      parentPost.commentIDs.push(newCmt._id);
      await parentPost.save();
    } else {
      const parentComment = await Comment.findById(pComment._id);
      if (!parentComment) return res.status(404).send("Parent comment not found");

      parentPost = await Post.findById(parentComment.parentPost);
      if (!parentPost) return res.status(404).send("Parent post not found");

      newCmt.parentPost = parentPost._id;
      newCmt.parentComment = parentComment._id;

      await newCmt.save();

      parentComment.commentIDs.push(newCmt._id);
      await parentComment.save();
    }

    const user = await User.findById(userId);
    if (user) {
      user.commentIDs.push(newCmt._id);
      await user.save();
    }

    console.log("New comment created");
    return res.status(200).send(newCmt._id);

  } catch (err) {
    console.error(" Error creating/updating comment", err);
    return res.status(500).send("Error processing comment");
  }
});

app.post("/createCommunity", authenticateJWT, async (req, res) => {
  try {
    const { name, description, communityID } = req.body;

    const user = await User.findOne({ _id: req.userId });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    if (communityID) {
      // Update existing community
      const existing = await Community.findById(communityID);
      if (!existing) {
        return res.status(404).json({ error: "Community not found" });
      }

      // Optionally, verify if current user is the creator
      if (existing.creator.toString() !== req.userId.toString()) {
        return res.status(403).json({ error: "Not authorized to edit this community" });
      }

      existing.name = name;
      existing.description = description;
      await existing.save();

      return res.status(200).json(existing);
    }

    // Create new community
    const newCommunity = await Community.create({
      name,
      description,
      creator: req.userId,
      members: [req.userId],
    });

    user.communityIDs.push(newCommunity._id);
    await user.save();

    return res.status(201).json(newCommunity);

  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: "Name already in use." });
    }
    return res.status(500).json({ error: err.message });
  }
});


app.post('/deleteCommunity', authenticateJWT, async (req, res) => {
  try {
    const { communityID } = req.body;

    const community = await Community.findById(communityID).populate('postIDs');
    if (!community) return res.status(404).json({ error: "Community not found" });

    // delete all post inside.
    for (const post of community.postIDs) {
      await deletePost(post); 
    }

    //Remove community from creator and all members
    const users = await User.find({ communityIDs: communityID });

    for (const user of users) {
      user.communityIDs = user.communityIDs.filter(id => id.toString() !== communityID.toString());

      // clean up postIDs that belonged to this community
      user.postIDs = user.postIDs.filter(pid => !community.postIDs.includes(pid.toString()));
      await user.save();
    }

    //  Finally delete the community
    await Community.deleteOne({ _id: communityID });

    res.status(200).json({ message: "commnity Deleted" });
  } catch (e) {
    console.error("Failed to delete community:", e);
    res.status(500).json({ error: "Server error deleting community" });
  }
});

app.post('/appPage/deleteComment', authenticateJWT, async function (req, res) {
  try{
    const comment = req.body.comment;
    await deleteComment(comment);
    return res.status(200).json({message: "comment deleted"});

  }catch(e){
    console.log(e);
    return res.status(500).json({message: "unable to delete Comment"})
  }});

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

app.post("/signup", async (req, res) => {
  console.log(req.body)
  try {

    const { firstName, lastName, username, password } = req.body;

    if (!firstName || !lastName || !username || !password) {
      return res.status(400).json({ error: "All fields are required." });
    }

    if (
      password.toLowerCase().includes(firstName.toLowerCase()) ||
      password.toLowerCase().includes(lastName.toLowerCase()) ||
      password.toLowerCase().includes(username.toLowerCase())
)   {
      return res.status(500).json({ error: "Password cannot contain your name or email." });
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
      sameSite: 'Lax', // or 'Strict'
      maxAge: 12 * 60 * 60 * 1000, // 12 hours
      // Avoid using 'secure: true' for local development unless you're using https
      secure: false 
    }).status(200).json({
      message: "login Successful"
    });
    
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal server error.' });

  }
});

app.post("/appPage/jointCommunity", authenticateJWT, async function(req, res){
  const com = req.body.community;

  try{
    const user = await User.findOne({_id: req.userId});
    const community = await Community.findOne({_id: com._id})

    community.members.push(user._id);
    community.memberCount++;
    await community.save();

    user.communityIDs.push(community._id);
    await user.save();

    return res.status(200).json({message: "user joined"});
  }catch(e){
    return res.status(500).json({message: "unable to joint Community"});
  }

})

app.post("/appPage/leaveCommunity", authenticateJWT, async function(req, res){
  const com = req.body.community;

  try{
    const user = await User.findOne({_id: req.userId});
    const community = await Community.findOne({_id: com._id})

    community.members = community.members.filter(id => id.toString() !== user._id.toString());
    community.memberCount--;
    await community.save();

    user.communityIDs = user.communityIDs.filter(id => id.toString() !== community._id.toString());
    await user.save();

    return res.status(200).json({message: "user leaved"});
  }catch(e){
    return res.status(500).json({message: "unable to leave Community"});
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