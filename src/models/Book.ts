import mongoose, { Schema } from "mongoose";

export interface IBook {
  number: number;
  title: string;
}

const bookSchema = new Schema<IBook>({
  number: { type: Number, required: true, unique: true },
  title: { type: String, required: true },
});

export default (mongoose.models.Book as mongoose.Model<IBook>) || mongoose.model<IBook>("Book", bookSchema, "books");
