const mongoose = require('mongoose');
const { Schema } = mongoose;

const UserSchema = new Schema({
    firstName: {type: String, required: true},
    lastName: {type: String, required: true},
    username: {type: String, required: true, unique: true},
    email: {type: String, required: true, unique: true,},
    passwordHash: {type: String, required: true},
    role: {type: String, enum: ['admin', 'user'], default: 'user'},
    karma: {type: Number, default: 0},
    communityIDs: [{type: Schema.Types.ObjectId, ref: 'Community'}],
    postIDs: [{type: Schema.Types.ObjectId, ref: 'Post'}],
    commentIDs: [{type: Schema.Types.ObjectId, ref: 'Comment'}]
}, {
    timestamps: true
})

module.exports = mongoose.model('User', UserSchema);
