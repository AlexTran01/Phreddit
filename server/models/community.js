const mongoose = require('mongoose');
const { Schema } = mongoose;

const CommunitySchema = new Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  description: {
    type: String,
    default: ''
  },
  // url: {
  //   type: String,
  //   required: true,
  //   unique: true
  // },
  startDate: {
    type: Date,
    default: Date.now
  },
  creator: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  postIDs: [
    {
      type: Schema.Types.ObjectId,
      ref: 'Post'
    }
  ],
  members: [
    {
      type: Schema.Types.ObjectId,
      ref: 'User'
    }
  ]
}, {
  timestamps: true 
});

module.exports = mongoose.model('Community', CommunitySchema);
