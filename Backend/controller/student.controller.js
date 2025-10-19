import mongoose from "mongoose";
import Student from "../models/student.model.js";

export const getAllStudent = async (req, res) => {
  try {
    const student = await Student.find();
    res.status(200).json(student);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching companies", error: error.message });
  }
};

export const getStudentById = async (req, res) => {
  const { id } = req.params;

  try {
    const student = await Student.findById(id);
    if (!student) {
      return res.status(404).json({ message: "student not found" });
    }
    res.status(200).json(student);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching student", error: error.message });
  }
};
export const createStudent = async (req, res) => {
  const { name, password, email, phone, gender, status, type, age, address } =
    req.body;

  try {
    const newStudent = new Student({
      name,
      password,
      email,
      phone,
      gender,
      status,
      type,
      age,
      address,
    });

    const savedStudent = await newStudent.save();
    res.status(201).json(savedStudent);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error creating student", error: error.message });
  }
};

export const deleteStudent = async (req, res) => {
  const { id } = req.params;

  try {
    const student = await Student.findByIdAndDelete(id);
    if (!student) {
      return res.status(404).json({ message: "student not found" });
    }
    res.status(200).json({ message: "student deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error deleting student", error: error.message });
  }
};

export const updateStudent = async (req, res) => {
  const { id } = req.params;
  const { name, password, email, phone, gender, status, type, age, address } =
    req.body;
  try {
    const student = await Student.findByIdAndUpdate(
      id,
      {
        name,
        password,
        email,
        phone,
        gender,
        status,
        type,
        age,
        address,
      },
      { new: true }
    );
    if (!student) {
      return res.status(404).json({ message: "student not found" });
    }
    res.status(200).json(student);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error updating student", error: error.message });
  }
};
