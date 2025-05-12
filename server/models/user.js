const mongoose = require('mongoose');
const { Schema } = mongoose;

const UserSchema = new Schema({
    firstName: {type: String, required: true},
    firstAndLast: {type: String, unique: true },
    lastName: {type: String, required: true},
    username: {type: String, required: true, unique: true},
    passwordHash: {type: String, required: true},
    role: {type: String, enum: ['admin', 'user'], default: 'user'},
    karma: {type: Number, default: 100},
    communityIDs: [{type: Schema.Types.ObjectId, ref: 'Community'}],
    postIDs: [{type: Schema.Types.ObjectId, ref: 'Post'}],
    commentIDs: [{type: Schema.Types.ObjectId, ref: 'Comment'}],
    userIDs: [{type: Schema.Types.ObjectId, ref: 'User'}]
}, {
    timestamps: true
})

module.exports = mongoose.model('User', UserSchema);
