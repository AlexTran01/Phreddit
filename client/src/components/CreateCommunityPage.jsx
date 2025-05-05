import { useState } from "react";
import { checkLinkFormat } from "../utils/checkLinkFormat";
import axios from 'axios';

export function CreateCommunityPage({communities, setCommunities, setCurrentView, setCurrentCommunityId}){

    const[cName, setCName] = useState("");
    const[cDes, setCDes] = useState("");
    const[cAuth, setCAuth] = useState("");

    async function handleOnClick(){
        if(cName.length === 0 || cDes.length === 0 || cAuth.length === 0){
            window.alert("please fill in the require fields");
            return;
        }

        if(!checkLinkFormat(cDes)){
          window.alert("please follow the link format");
          return;  
        }

        const community = {
            name: cName,
            description: cDes,
            postIDs: [],
            startDate: new Date(),
            members: [cAuth],
            memberCount: 1,
        }
        
        try{
            const res = await axios.post('http://localhost:8000/createCommunity', community);
            console.log("community created", res.data);

            communities.push(community);
            setCommunities(communities);
            setCurrentView("community");
            setCurrentCommunityId(community.communityID);

        }catch (e){
            console.log("unable to create the community")
        }
    }

    return(
        <div className="new-community-page-container">

            <h2 className="header">Create New Community</h2>

            <div className="name-container">
                <div className="label-container" style={{display: 'flex'}}>
                    <p>Community Name:</p>
                    <p className="star">*</p>
                </div>

                <textarea className="input-name input" name="text" id="community-name" maxLength="100" value={cName} onChange={(e)=>setCName(e.target.value)}></textarea>
            </div>

            <div className="description">
                <div className="label-container" style={{display: 'flex'}}>
                    <p>Description:</p>
                    <p className="star">*</p>
                </div>

                <textarea className="input-description input" name="text" id="community-description" maxLength="500" value={cDes} onChange={(e)=>setCDes(e.target.value)}></textarea>
            </div>

            <div className="author-container">
                <div className="label-container" style={{display: 'flex'}}>
                    <p>Username:</p>
                    <p className="star">*</p>
                </div>

                <textarea className="input-author input" name="text" id="community-author" maxLength="100" value={cAuth} onChange={(e)=>setCAuth(e.target.value)}></textarea>
            </div>

            <button className="engender-button" onClick={handleOnClick}>Engender Community</button>

        </div>
    
    );
}