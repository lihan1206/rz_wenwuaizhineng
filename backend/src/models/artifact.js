import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema(
  {
    userName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30
    },
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300
    }
  },
  {
    timestamps: true,
    _id: true
  }
);

const artifactSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    era: {
      type: String,
      required: true,
      trim: true
    },
    material: {
      type: String,
      required: true,
      trim: true
    },
    museum: {
      type: String,
      required: true,
      trim: true
    },
    sourcePlace: {
      type: String,
      required: true,
      trim: true
    },
    intro: {
      type: String,
      required: true,
      trim: true
    },
    detailText: {
      type: String,
      required: true,
      trim: true
    },
    imageUrl: {
      type: String,
      required: true,
      trim: true
    },
    tags: {
      type: [String],
      default: []
    },
    likes: {
      type: Number,
      default: 0
    },
    views: {
      type: Number,
      default: 0
    },
    comments: {
      type: [feedbackSchema],
      default: []
    }
  },
  {
    timestamps: true
  }
);

artifactSchema.index({
  title: "text",
  era: "text",
  material: "text",
  museum: "text",
  sourcePlace: "text",
  intro: "text",
  detailText: "text",
  tags: "text"
});

export const Artifact = mongoose.model("Artifact", artifactSchema);
