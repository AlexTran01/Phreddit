import React from 'react';
import '../stylesheets/navbar.css'

export default function NavBar({
  communities = [],
  currentView,
  currentCommunityId,
  onHomeClick,
  onCreateCommunityClick,
  onCommunityClick
}) {
    return (
        <nav id="nav-bar">
            <div id="nav-home">
                <a
                id="home-link"
                href="/"
                style={{ backgroundColor: currentView === 'home' ? '#ff4500' : '' }}
                onClick={e => {e.preventDefault(); onHomeClick();}}
                >
                    Home
                </a>
            </div>

            <hr className="nav-delimiter"/>

            <button 
            id="create-community-btn"
            style={{ backgroundColor: currentView === 'create-community' ? '#ff4500' : '' }}
            onClick={onCreateCommunityClick}
            >
                Create Community
            </button>

            <h3>Communities</h3>

            <ul id="community-list">
                {communities.map(comm => (
                    <li key={comm.id}>
                        <button
                        style={{
                            backgroundColor:
                              currentView === 'community' && currentCommunityId === comm.id
                                ? '#888888'
                                : ''
                        }}
                        onClick={e => {e.preventDefault(); onCommunityClick(comm.id);}}
                        >
                            {comm.name}
                        </button>
                    </li>
                ))}
            </ul>
        </nav>
    );
}