import mongoose from "mongoose";

const courseSchema=new mongoose.Schema({
    name:{
        type:String;
        required:true;
    },
    description:{
        type:String;
        required:true;
    },
    schedule:{
        type:String:
        required:true
    }

});
const Course=mongoose.model("course",courseSchema);
export default Course;

