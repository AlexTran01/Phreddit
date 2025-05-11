const mongoose = require('mongoose');
const { Schema } = mongoose;

const CommentSchema = new Schema({
  content: {
    type: String,
    required: true
  },
  parentPost: {
    type: Schema.Types.ObjectId,
    ref: 'Post',
    required: false
  },
  parentComment: {
    type: Schema.Types.ObjectId,
    ref: 'Comment',
    required: false
  },
  commentIDs: [
    {
      type: Schema.Types.ObjectId,
      ref: 'Comment'
    }
  ],
  commentedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  commentedDate: {
    type: Date,
    default: Date.now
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
  {
    type: Schema.Types.ObjectId,
    ref: 'User'
  }
  ]}, {
  timestamps: true 
});

module.exports = mongoose.model('Comment', CommentSchema);
