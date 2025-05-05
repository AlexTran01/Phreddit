import React from 'react';
import timeSince from '..utils/timeSince';

export default function PostMeTa({ postedBy, postedDate }){
    return (
        <div className= "post-meta">
            {postedBy} • {timeSince(postedDate)}
        </div>
    )
}