import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const ref = (name) => ({ type: Schema.Types.ObjectId, ref: name, required: true });
const title = { type: String, required: true, trim: true, maxlength: 120 };

export const User = model('User', new Schema({
  name: title,
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false }
}));

export const Board = model('Board', new Schema({
  title,
  members: [{ _id: false, user: ref('User'), role: { type: String, enum: ['owner', 'editor', 'viewer'], required: true } }],
  lists: [{ title }]
}, { timestamps: true }));

export const Card = model('Card', new Schema({
  board: { ...ref('Board'), index: true },
  list: { type: Schema.Types.ObjectId, required: true },
  title,
  description: { type: String, default: '', maxlength: 2000 },
  order: { type: Number, default: 0 }
}, { timestamps: true }));
