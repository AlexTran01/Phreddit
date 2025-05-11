import React, {useState} from 'react';
import '../stylesheets/new-post.css';
import axios from 'axios';
import { checkLinkFormat } from '../utils/checkLinkFormat';

export default function NewPostPage({ communities, linkFlairs, onDone}){
    const [community, setCommunity] = useState('');
    const [title, setTitle] = useState('');
    const [flair, setFlair] = useState('');
    const [content, setContent] = useState('');
    const [username, setUsername] = useState('');
    const [errors, setErrors] = useState({});

    const validate = () => {
        const e ={};
        if(!community) e.community = 'Required';
        if(!title.trim()) e.title = 'Required';
        if(!content.trim()) e.content = 'Required';
        if(!username.trim()) e.username = 'Required';
        return e;
    }

    const handleSubmit = async () => {
        const errs = validate();
        if (Object.keys(errs).length) {
          setErrors(errs);
          return;
        }

        if(!checkLinkFormat(content)){
            window.alert("please follow the format of link creation")
            return;
        }

        console.log(community)

        const newPost = {
            communityID: community,
            title: title, 
            content: content, 
            postedBy: username,
            postedDate: new Date(),
            linkFlairID: undefined,
        };

      try{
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

        console.log("postID: " + res.data);
        onDone();
      }catch(e){
        console.log(e);
      }

        onDone();
      };

    return (
        <div className="new-post-page">
            <h2 className='header'>Create a Post</h2>

            <div style={{display:'flex'}}>
                <label>Choose Community:</label>
                <p className='star'>*</p>
            </div>
            

            <select value ={community} onChange={e => setCommunity(e.target.value)}>
                <option value="">Choose...</option>
                {communities.map(c => (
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

            
            <div style={{display: 'flex'}}>
                <label>Creator:</label>
                <p className='star'>*</p>
            </div>

            <input 
                placeholder="Enter Username" 
                value={username} 
                onChange={e => setUsername(e.target.value)}
            />
            {errors.username && <div className="error">{errors.username}</div>}

            <button className="submit-post-btn" onClick={handleSubmit}>Submit Post</button>
        </div>
    );
}