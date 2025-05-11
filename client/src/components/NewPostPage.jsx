import React, {useState, useEffect} from 'react';
import '../stylesheets/new-post.css';
import axios from 'axios';
import { checkLinkFormat } from '../utils/checkLinkFormat';

export default function NewPostPage({ communities, linkFlairs, onDone, postID, posts, setCurrentView, user}){
    const [community, setCommunity] = useState('');
    const [title, setTitle] = useState('');
    const [flair, setFlair] = useState('');
    const [content, setContent] = useState('');
    // const [username, setUsername] = useState('');
    const [errors, setErrors] = useState({});

    // console.log("postID:" ,postID)
    let currentPost = null;

    useEffect(() => {
        if (postID) {
            currentPost = posts.find(p => p._id.toString() === postID.toString());
            if (currentPost) {
                let lFContent = null;
                if(currentPost.linkFlairID){
                    lFContent = linkFlairs.find(l => l._id.toString() === currentPost.linkFlairID.toString()).content
                }
                setTitle(currentPost.title);
                setContent(currentPost.content);
                setCommunity(currentPost.communityID);
                setFlair(lFContent || '');
            }
        }
    }, [postID, posts]);

    
    const userCommunityIDs = user?.communityIDs?.map(id => id.toString()) || [];

    const sortedCommunities = [...communities].sort((a, b) => {
        const aID = a._id.toString();
        const bID = b._id.toString();

        const aIndex = userCommunityIDs.indexOf(aID);
        const bIndex = userCommunityIDs.indexOf(bID);

        const aInUser = aIndex !== -1;
        const bInUser = bIndex !== -1;

        if (aInUser && bInUser) {
            return aIndex - bIndex; 
        } else if (aInUser) {
            return -1;
        } else if (bInUser) {
            return 1;
        } else {
            return 0; 
        }
    });


    const validate = () => {
        const e ={};
        if(!community) e.community = 'Required';
        if(!title.trim()) e.title = 'Required';
        if(!content.trim()) e.content = 'Required';
        return e;
    }

    const handleSubmit = async () => {
        const errs = validate();
        if (Object.keys(errs).length) {
            setErrors(errs);
            return;
        }
    
        if (!checkLinkFormat(content)) {
            window.alert("please follow the format of link creation");
            return;
        }
    
        try {
            if (postID) {
                await handleEditPost(); // Ensure this calls backend properly
                return;
            }
    
            const res = await axios.post("http://localhost:8000/createPost",
                {
                    postInfo: {
                        communityID: community,
                        title,
                        content,
                        postedDate: new Date()
                    },
                    linkFlairContent: flair || undefined
                },
                {
                    withCredentials: true
                }
            );
    
            console.log("Created postID: " + res.data);
            onDone();
        } catch (e) {
            console.log(e);
        }
    };
    

    async function handleEditPost() {
        try {
            const res = await axios.post("http://localhost:8000/createPost", 
                {
                    postInfo: {
                        _id: postID,
                        communityID: community,
                        title,
                        content
                    },
                    linkFlairContent: flair || undefined
                },
                { withCredentials: true }
            );
    
            console.log("Edited postID: " + res.data);
            onDone();
        } catch (e) {
            console.log(e);
        }
    }
    
    async function deletePost(){
        try{
            const res = await axios.post("http://localhost:8000/appPage/deletePost",{post: posts.find(p => p._id.toString() === postID) },{withCredentials: true});
            console.log(res)
            setCurrentView("profile");
        }catch(e){
            console.log(e)
        }

    }

    return (
        <div className="new-post-page">
            <h2 className='header'>Create a Post</h2>

            <div style={{display:'flex'}}>
                <label>Choose Community:</label>
                <p className='star'>*</p>
            </div>
            

            <select value ={community} onChange={e => setCommunity(e.target.value)}>
                <option value="">Choose...</option>
                {sortedCommunities.map(c => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                ))}
            </select>
            {errors.community && <div className="error">{errors.community}</div>}
            
            <div style={{display: 'flex'}}>
                <label>Post Title:</label>
                <p className='star'>*</p>
            </div>
           

            <input
                placeholder="Enter Post Title (Max 100 characters)" 
                value={title} 
                onChange={e => setTitle(e.target.value)} 
                maxLength ={100}
            />
            {errors.title && <div className="error">{errors.title}</div>}

            <label>Choose Link Flair:</label>

            <select value={flair} onChange={e => setFlair(e.target.value)}>
                <option value="">Create New/None</option>
                {linkFlairs.map(f => (
                    <option key={f._id} value={f.content}>{f.content}</option>
                ))}
            </select>
            <input
                placeholder="Enter Link Flair (Max 30 characters) (Optional)"
                value={flair} 
                onChange={e => setFlair(e.target.value)} maxLength ={30}
            />
            
           
            <div style={{display: 'flex'}}>
                <label>Post Content:</label>
                <p className='star'>*</p>
            </div>

            <textarea
                placeholder="Enter Post Content"
                value ={content} 
                onChange={e => setContent(e.target.value)}
            />
            {errors.content && <div className="error">{errors.content}</div>}

            <button className="submit-post-btn" onClick={handleSubmit}>Submit Post</button>
            {postID && <button onClick={deletePost}className='button'>Delete Post</button>}
        </div>
    );
}