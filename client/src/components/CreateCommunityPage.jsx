import { useEffect, useState } from "react";
import { checkLinkFormat } from "../utils/checkLinkFormat";
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';

export function CreateCommunityPage({communities, setCommunities, setCurrentView, setCurrentCommunityId, onCreate, communityID}){

    const[cName, setCName] = useState("");
    const[cDes, setCDes] = useState("");

    // let currentCommunity = null

    useEffect(() => {
        if (!communityID) return; 
      
        const currentCommunity = communities.find(com => com._id.toString() === communityID.toString());
        if (currentCommunity) {
          setCName(currentCommunity.name);
          setCDes(currentCommunity.description);
        }
      }, [communityID, communities]);
      
    async function handleOnClick() {
        if (cName.length === 0 || cDes.length === 0) {
          window.alert("Please fill in the required fields");
          return;
        }
      
        if (!checkLinkFormat(cDes)) {
          window.alert("Please follow the link format");
          return;
        }
      
        const community = {
          name: cName,
          description: cDes,
          communityID: communityID || undefined  
        };
      
        try {
          const res = await axios.post('http://localhost:8000/createCommunity', community, { withCredentials: true });
          console.log("Community saved", res.data);
      
          await onCreate()
        //   setCommunityID(null);
          setCurrentCommunityId(res.data._id);
        } catch (e) {
          console.log("Unable to create/update community", e);
          toast.error(e.response?.data?.error);
        }
    }
      

    async function handleDeleteCommunity() {
        if (!window.confirm("Are you sure you want to delete this community? This action cannot be undone.")) return;
      
        try {
          const res = await axios.post('http://localhost:8000/deleteCommunity', { communityID }, { withCredentials: true });
          console.log("Community deleted", res.data);
          
          setCurrentCommunityId(null);
          setCurrentView("profile");
        } catch (e) {
          console.log("Failed to delete community:", e);
          toast.error("Failed to delete community.");
        }
      }
      

    return(
        <div className="new-community-page-container">
            <ToastContainer pauseOnHover={false} autoClose={2000} position="top-right"/>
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


            <button className="engender-button" onClick={handleOnClick}>Engender Community</button>

            {communityID && <button className="button" onClick={handleDeleteCommunity}> Delete Community</button>}
        </div>
    
    );
}