import mongoose, { Document, Schema } from "mongoose";

export interface IHome extends Document {
  heading: string;
  subHeading: string;
  lastUpdated?: string;
}

const HomeSchema: Schema<IHome> = new Schema<IHome>({
  heading: { type: String, required: true },
  subHeading: { type: String, required: true },
  lastUpdated: { type: String },
});

export default mongoose.model<IHome>("Home", HomeSchema);