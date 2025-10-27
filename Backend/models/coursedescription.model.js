import mongoose from "mongoose";

const courseDescriptionSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: [String],
    required: true,
  },

  monthlyPrice: {
    type: Number,
    required: true,
  },
  yearlyPrice: {
    type: Number,
    required: true,
  },
  duration: {
    type: String,
    required: true,
  },
});

const CourseDescription = mongoose.model(
  "courseDescription",
  courseDescriptionSchema
);

export default CourseDescription;
