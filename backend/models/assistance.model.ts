import mongoose, { Document, Schema } from "mongoose";

export interface IAssistance extends Document {
  // heading: string;
  // subheading: string;
  shortDescription:string;
  description1: string;
  description2: string;
  category: string;
  buttonText: string; 
  // path: string;       
  createdAt?: Date;
  updatedAt?: Date;
}

const AssistanceSchema: Schema<IAssistance> = new Schema<IAssistance>({
  // heading: { type: String, required: true },
  // subheading: { type: String, required: true },
  category: { type: String, required: true },
  shortDescription: { type: String, required: true },
  description1: { type: String, required: true },
  description2: { type: String, required: true },
  buttonText: { type: String, required: true }, 
  // path: { type: String, required: true },       
  },
  { timestamps: true } 
);

AssistanceSchema.index({
  shortDescription: "text",
  description1: "text",
  description2: "text",
});

export default mongoose.model<IAssistance>("Assistance", AssistanceSchema);