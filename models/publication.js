const {Schema, model} = require("mongoose");

const PublicationSchema = new Schema({
    text: {type: String, required: true},
    file: String,
    user: {type: Schema.ObjectId, ref: "User"},
    created_at: {type: Date, default: Date.now}
});

module.exports = model("Publication", PublicationSchema,"publications");