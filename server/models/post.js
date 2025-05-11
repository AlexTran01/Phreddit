const mongoose = require('mongoose');
const { Schema } = mongoose;

const PostSchema = new Schema({
  title: {
    type: String,
    required: true
  },
  content: {
    type: String,
    required: true
  },
  linkFlairID: {
    type: Schema.Types.ObjectId,
    ref: 'LinkFlair',
    required: false
  },
  postedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  communityID: {
    type: Schema.Types.ObjectId,
    ref: 'Community',
    required: true
  },
  postedDate: {
    type: Date,
    default: Date.now
  },
  commentIDs: [
    {
      type: Schema.Types.ObjectId,
      ref: 'Comment'
    }
  ],
  views: {
    type: Number,
    default: 0
  },
  negativeVoteCount: { 
    type: Number,
    default: 0
  },
  positiveVoteCount:{
    type: Number,
    default: 0
  },
  voters: [
    {type: Schema.Types.ObjectId, ref: 'User'}
  ]
}, {
  timestamps: true  
});

module.exports = mongoose.model('Post', PostSchema);
