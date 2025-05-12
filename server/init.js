/* server/init.js
** You must write a script that will create documents in your database according
** to the datamodel you have defined for the application.  Remember that you 
** must at least initialize an admin user account whose credentials are derived
** from command-line arguments passed to this script. But, you should also add
** some communities, posts, comments, and link-flairs to fill your application
** some initial content.  You can use the initializeDB.js script from PA03 as 
** inspiration, but you cannot just copy and paste it--you script has to do more
** to handle the addition of users to the data model.
*/
// initializeDB.js - Will add initial application data to MongoDB database
// Run this script to test your schema
// Start the mongoDB service as a background process before running the script
// Pass URL of your mongoDB instance as first argument
// (e.g., mongodb://127.0.0.1:27017/phreddit)

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const CommunityModel = require('./models/community');
const PostModel = require('./models/post');
const CommentModel = require('./models/comment');
const LinkFlairModel = require('./models/linkflair');
const UserModel = require('./models/user')

let userArgs = process.argv.slice(2);

if (!userArgs[0].startsWith('mongodb')) {
    console.log('ERROR: You need to specify a valid mongodb URL as the first argument');
    return
}

let mongoDB = userArgs[0];
mongoose.connect(mongoDB);
let db = mongoose.connection;
db.on('error', console.error.bind(console, 'MongoDB connection error:'));

function createLinkFlair(linkFlairObj) {
    let newLinkFlairDoc = new LinkFlairModel({
        content: linkFlairObj.content,
    });
    return newLinkFlairDoc.save();
}

function createComment(commentObj) {
    let newCommentDoc = new CommentModel({
        content: commentObj.content,
        commentedBy: commentObj.commentedBy,
        parentComment: commentObj.parentComment,
        parentPost: commentObj.parentPost,
        commentedDate: commentObj.commentedDate,
        commentIDs: commentObj.commentIDs,
    });
    return newCommentDoc.save();
}

function createPost(postObj) {
    let newPostDoc = new PostModel({
        title: postObj.title,
        content: postObj.content,
        postedBy: postObj.postedBy,
        postedDate: postObj.postedDate,
        communityID: postObj.communityID,
        views: postObj.views,
        linkFlairID: postObj.linkFlairID,
        commentIDs: postObj.commentIDs,
    });
    return newPostDoc.save();
}

function createUser(userObj){
    let newUser = new UserModel({
        firstName: userObj.firstName,
        lastName: userObj.lastName,
        username: userObj.username,
        firstAndLast: userObj.firstAndLast,
        passwordHash: userObj.passwordHash,
        role: userObj.role,
        karma: userObj.karma,
        communityIDs: userObj.communityIDs,
        postIDs: userObj.postIDs,
        commentIDs: userObj.commentIDs
    });
    return newUser.save();
}

function createCommunity(communityObj) {
    let newCommunityDoc = new CommunityModel({
        name: communityObj.name,
        description: communityObj.description,
        creator: communityObj.creator,
        postIDs: communityObj.postIDs,
        startDate: communityObj.startDate,
        members: communityObj.members,
    });
    return newCommunityDoc.save();
}

async function updateUserCommentIDs(userRef, commentRef){
    const user = await UserModel.findOne({_id: userRef});
    // console.log(user);
    user.commentIDs.push(commentRef);
    return await user.save();
}

async function updateUserPostIDs(userRef, postRef){
    const user = await UserModel.findOne({_id: userRef});
    user.postIDs.push(postRef);
    return await user.save();
}

// async function updatePostCommunityID(postRef, communityRef){
//     const post = await PostModel.findOne({_id: userRef});
//     post.communityID = communityRef;
//     return await post.save();
// }

async function updateCommunityPostIDs(comRef, postRef){
    const com = await CommunityModel.findOne({_id: comRef});
    com.postIDs.push(postRef);
    return await com.save();
}

async function updateUserCommunityIDs(userRef, communityRef){
    const user = await UserModel.findOne({_id: userRef});
    user.communityIDs.push(communityRef);
    return await user.save();
}

async function updateAdminUserIDs(adminRef, userRef){
    const admin = await UserModel.findOne({_id: adminRef});
    admin.userIDs.push(userRef);
    return await admin.save();
}

async function updateCommentParentComment(cmtRef, parentCmtRef){
    const cmt = await CommentModel.findOne({_id: cmtRef});
    const parentCmt = await CommentModel.findOne({_id: parentCmtRef});
    cmt.parentComment = parentCmtRef;
    cmt.parentPost = parentCmt.parentPost; 
    return await cmt.save();
}

async function updateCommentParentPost(cmtRef, postRef){
    const cmt = await CommentModel.findOne({_id: cmtRef});
    cmt.parentPost = postRef;
    return await cmt.save();
}


async function initializeDB() {
    // link flair objects
    const linkFlair1 = { // link flair 1
        linkFlairID: 'lf1',
        content: 'The jerkstore called...', 
    };
    const linkFlair2 = { //link flair 2
        linkFlairID: 'lf2',
        content: 'Literal Saint',
    };
    const linkFlair3 = { //link flair 3
        linkFlairID: 'lf3',
        content: 'They walk among us',
    };
    const linkFlair4 = { //link flair 4
        linkFlairID: 'lf4',
        content: 'Worse than Hitler',
    };

    let linkFlairRef1 = await createLinkFlair(linkFlair1);
    let linkFlairRef2 = await createLinkFlair(linkFlair2);
    let linkFlairRef3 = await createLinkFlair(linkFlair3);
    let linkFlairRef4 = await createLinkFlair(linkFlair4);

     //user objects:

    //pass of admin: 1
    const hashPass1 = await bcrypt.hash("1", 10);
    const user1 = {
        firstName: "admin",
        lastName: "admin",
        username: "main@gmail.com",
        firstAndLast: "adminadmin",
        passwordHash: hashPass1,
        role: "admin",
        karma: 1000,
        communityIDs: [],
        postIDs: [],
        commentIDs: []
    }
 
    //pass of user2: 123
    const hashPass2 = await bcrypt.hash("123", 10);
    const user2 = {
        firstName: "tri",
        lastName: "do",
        firstAndLast:"trido",
        username: "tri@gmail.com",
        passwordHash: hashPass2,
        role: "user",
        karma: 100,
        communityIDs: [],
        postIDs: [],
        commentIDs: []
    }
   
    //pass of user3: 456
     const hashPass3 = await bcrypt.hash("456", 10);
     const user3 = {
         firstName: "alex",
         lastName: "tran",
         firstAndLast:"alextran",
         username: "alex@gmail.com",
         passwordHash: hashPass3,
         role: "user",
         karma: 100,
         communityIDs: [],
         postIDs: [],
         commentIDs: []
     }

    let userRef1 = await createUser(user1);
    let userRef2 = await createUser(user2);
    let userRef3 = await createUser(user3);
    await updateAdminUserIDs(userRef1, userRef2);
    await updateAdminUserIDs(userRef1, userRef3);

    
    // comment objects
    const comment7 = { // comment 7
        commentID: 'comment7',
        content: 'Generic poster slogan #42',
        commentIDs: [],
        commentedBy: userRef2,
        commentedDate: new Date('September 10, 2024 09:43:00'),
    };
    let commentRef7 = await createComment(comment7);
    await  updateUserCommentIDs(userRef2, commentRef7);
    // await  updateUserCommentIDs(userRef1, commentRef7);
    
    const comment6 = { // comment 6
        commentID: 'comment6',
        content: 'I want to believe.',
        commentIDs: [commentRef7],
        commentedBy: userRef3,
        commentedDate: new Date('September 10, 2024 07:18:00'),
    };
    let commentRef6 = await createComment(comment6);
    await  updateUserCommentIDs(userRef3, commentRef6);
    await updateCommentParentComment(commentRef7, commentRef6);
    // await  updateUserCommentIDs(userRef1, commentRef6);

    const comment5 = { // comment 5
        commentID: 'comment5',
        content: 'The same thing happened to me. I guest this channel does still show real history.',
        commentIDs: [],
        commentedBy: userRef3,
        commentedDate: new Date('September 09, 2024 017:03:00'),
    }
    let commentRef5 = await createComment(comment5);
    await  updateUserCommentIDs(userRef3, commentRef5);
    // await  updateUserCommentIDs(userRef1, commentRef5);
    
    const comment4 = { // comment 4
        commentID: 'comment4',
        content: 'The truth is out there.',
        commentIDs: [commentRef6],
        commentedBy: userRef2,
        commentedDate: new Date('September 10, 2024 6:41:00'),
    };
    let commentRef4 = await createComment(comment4);
    await  updateUserCommentIDs(userRef2, commentRef4);
    await updateCommentParentComment(commentRef6, commentRef4);
    // await  updateUserCommentIDs(userRef1, commentRef4);
    
    const comment3 = { // comment 3
        commentID: 'comment3',
        content: 'My brother in Christ, are you ok? Also, YTJ.',
        commentIDs: [],
        commentedBy: userRef2,
        commentedDate: new Date('August 23, 2024 09:31:00'),
    };
    let commentRef3 = await createComment(comment3);
    await  updateUserCommentIDs(userRef2, commentRef3);
    // await  updateUserCommentIDs(userRef1, commentRef3);
    
    const comment2 = { // comment 2
        commentID: 'comment2',
        content: 'Obvious rage bait, but if not, then you are absolutely the jerk in this situation. Please delete your Tron vehicle and leave is in peace.  YTJ.',
        commentIDs: [],
        commentedBy: userRef2,
        commentedDate: new Date('August 23, 2024 10:57:00'),
    };
    let commentRef2 = await createComment(comment2);
    await  updateUserCommentIDs(userRef2, commentRef2);
    // await  updateUserCommentIDs(userRef1, commentRef2);

    const comment1 = { // comment 1
        commentID: 'comment1',
        content: 'There is no higher calling than the protection of Tesla products.  God bless you sir and God bless Elon Musk. Oh, NTJ.',
        commentIDs: [commentRef3],
        commentedBy: userRef3,
        commentedDate: new Date('August 23, 2024 08:22:00'),
    };
    let commentRef1 = await createComment(comment1);
    await updateUserCommentIDs(userRef3, commentRef1);
    await updateCommentParentComment(commentRef3, commentRef1);
    // await updateUserCommentIDs(userRef1, commentRef1);
    
    
    // community objects
    const community1 = {// community object 1
        communityID: 'community1',
        name: 'Am I the Jerk?',
        description: 'A practical application of the principles of justice.',
        postIDs: [],
        startDate: new Date('August 10, 2014 04:18:00'),
        creator: userRef2,
        members: [userRef2],
        memberCount: 1,
    };
    let communityRef1 = await createCommunity(community1);
    await updateUserCommunityIDs(userRef2, communityRef1);
    // await updateUserCommunityIDs(userRef1, communityRef1);
    // await updatePostCommunityID(postRef1, communityRef1);
    


    const community2 = { // community object 2
        communityID: 'community2',
        name: 'The History Channel',
        description: 'A fantastical reimagining of our past and present.',
        postIDs: [],
        startDate: new Date('May 4, 2017 08:32:00'),
        creator: userRef3,
        members: [userRef3],
        memberCount: 1,
    };
    let communityRef2 = await createCommunity(community2);
    await updateUserCommunityIDs(userRef3, communityRef2);
    // await updateUserCommunityIDs(userRef1, communityRef2);
    // await updatePostCommunityID(postRef2, communityRef2);

    // post objects
    const post1 = { // post 1
        postID: 'p1',
        title: 'AITJ: I parked my cybertruck in the handicapped spot to protect it from bitter, jealous losers.',
        content: 'Recently I went to the store in my brand new Tesla cybertruck. I know there are lots of haters out there, so I wanted to make sure my truck was protected. So I parked it so it overlapped with two of those extra-wide handicapped spots.  When I came out of the store with my beef jerky some Karen in a wheelchair was screaming at me.  So tell me prhreddit, was I the jerk?',
        linkFlairID: linkFlairRef1,
        postedBy: userRef2,
        communityID: communityRef1,
        postedDate: new Date('August 23, 2024 01:19:00'),
        commentIDs: [commentRef1, commentRef2],
        views: 14,
    };
    let postRef1 = await createPost(post1);
    await updateUserPostIDs(userRef2, postRef1);
    await updateCommentParentPost(commentRef1, postRef1);
    await updateCommentParentPost(commentRef2, postRef1);
    await updateCommentParentPost(commentRef3, postRef1);
    await updateCommunityPostIDs(communityRef1, postRef1);

    // await updateUserPostIDs(userRef1, postRef1);
    
    const post2 = { // post 2
        postID: 'p2',
        title: "Remember when this was a HISTORY channel?",
        content: 'Does anyone else remember when they used to show actual historical content on this channel and not just an endless stream of alien encounters, conspiracy theories, and cryptozoology? I do.\n\nBut, I am pretty sure I was abducted last night just as described in that show from last week, "Finding the Alien Within".  Just thought I\'d let you all know.',
        linkFlairID: linkFlairRef3,
        postedBy: userRef3,
        communityID: communityRef2,
        postedDate: new Date('September 9, 2024 14:24:00'),
        commentIDs: [commentRef4, commentRef5],
        views: 1023,
    };
    
    let postRef2 = await createPost(post2);
    await updateUserPostIDs(userRef3, postRef2);
    await updateCommentParentPost(commentRef4, postRef2);
    await updateCommentParentPost(commentRef5, postRef2);
    await updateCommentParentPost(commentRef6, postRef2);
    await updateCommentParentPost(commentRef7, postRef2);
    await updateCommunityPostIDs(communityRef2, postRef2);
    // await updateUserPostIDs(userRef1, postRef2);

    if (db) {
        db.close();
    }
    console.log("done");
}

initializeDB()
    .catch((err) => {
        console.log('ERROR: ' + err);
        console.trace();
        if (db) {
            db.close();
        }
    });

console.log('processing...');