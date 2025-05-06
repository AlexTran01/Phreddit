const mongoose = require('mongoose');
const { Schema } = mongoose;

const LinkFlairSchema = new Schema({
  content: {
    type: String,
    required: true,
    unique: true
  }
}, {
  timestamps: true  // adds createdAt & updatedAt
});

module.exports = mongoose.model('LinkFlair', LinkFlairSchema);
