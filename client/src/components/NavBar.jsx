import React, { use } from 'react';
import '../stylesheets/navbar.css'

export default function NavBar({
  communities,
  currentView,
  currentCommunityId,
  onHomeClick,
  onCreateCommunityClick,
  onCommunityClick,
  user
}) {
    // console.log("user in navBar: ", user);
    let userCommunities = null;
    let notUserCommunities = null;
  
    if(user){
        // console.log("user.communityIDs:",user.communityIDs)
        userCommunities = communities.filter(com => user.communityIDs.includes(com._id.toString()));
        // console.log("user Communities:",userCommunities)
        notUserCommunities = communities.filter(com => !(user.communityIDs.includes(com._id.toString())))
        
    }

    return (
        <nav id="nav-bar">
            <div id="nav-home">
                <a
                id="home-link"
                // href="/"
                style={{ backgroundColor: currentView === 'home' ? '#ff4500' : '' }}
                onClick={e => {e.preventDefault(); onHomeClick();}}
                >
                    Home
                </a>
            </div>

            <hr className="nav-delimiter"/>

            {user ?  (<button 
                        id="create-community-btn"
                        style={{ backgroundColor: currentView === 'create-community' ? '#ff4500' : '' }}
                        onClick={onCreateCommunityClick}
                        >Create Community
                    </button>)
            
            :       (<button id="create-community-btn-guest-view" >Create Community</button>)
            }

            <h3>Communities</h3>
            
            {user ? 
                <ul id="community-list">
                    {userCommunities.map(comm => (
                        <li key={comm._id}>
                            <button
                            style={{
                                backgroundColor:
                                currentView === 'community' && currentCommunityId === comm._id
                                    ? '#888888'
                                    : ''
                            }}
                            onClick={e => {e.preventDefault(); onCommunityClick(comm._id);}}
                            >
                                {comm.name}
                            </button>
                        </li>
                    ))}

                    {notUserCommunities && 
                        <>                    
                            <hr id='community-list-delimiter'/>

                            {notUserCommunities.map(comm => (
                                <li key={comm._id}>
                                    <button
                                    style={{
                                        backgroundColor:
                                        currentView === 'community' && currentCommunityId === comm._id
                                            ? '#888888'
                                            : ''
                                    }}
                                    onClick={e => {e.preventDefault(); onCommunityClick(comm._id);}}
                                    >
                                        {comm.name}
                                    </button>
                                </li>
                            ))}
                        </>
                    }
                </ul>
            :
                <ul id="community-list">
                    {communities.map(comm => (
                        <li key={comm._id}>
                            <button
                            style={{
                                backgroundColor:
                                currentView === 'community' && currentCommunityId === comm._id
                                    ? '#888888'
                                    : ''
                            }}
                            onClick={e => {e.preventDefault(); onCommunityClick(comm._id);}}
                            >
                                {comm.name}
                            </button>
                        </li>
                    ))}
                </ul>
            }
        </nav>
    );
}