export function SortButton({posts, setSortedPosts, allComments}){

    function findLatestCommentDate(comment) {
        let latest = new Date(comment.commentedDate);
        comment.commentIDs.forEach(childID => {
        const child = allComments.find(c => c._id.toString() === childID.toString());
        if (child) {
            const childDate = findLatestCommentDate(child);
        if (childDate > latest) latest = childDate;
        }
        });
    return latest;
    }

    function getLatestCommentDate(post) {
        let latest = new Date(post.postedDate);
        post.commentIDs.forEach(cid => {
        const comment = allComments.find(c => c._id.toString() === cid.toString());
        if (comment) {
            const commentDate = findLatestCommentDate(comment);
            if (commentDate > latest) latest = commentDate;
        }
        });
    return latest;
    }

    const sortHandlers = {
        Newest: () => setSortedPosts([...posts].sort((a, b) => new Date(b.postedDate) - new Date(a.postedDate))),
        Oldest: () => setSortedPosts([...posts].sort((a, b) => new Date(a.postedDate) - new Date(b.postedDate))),
        Active: () => setSortedPosts(
            [...posts].sort((a, b) => {
              const diff = getLatestCommentDate(b) - getLatestCommentDate(a);
              if (diff !== 0) return diff;
              return new Date(b.postedDate) - new Date(a.postedDate);  // tie‑breaker
            })
          )
    };

    return(
        <div className="sort-buttons">
            {['Newest','Oldest','Active'].map(label => (
                <button key={label} className="btn button" ley={label} onClick={sortHandlers[label]}>{label}</button>
            ))}
        </div>
    );
}