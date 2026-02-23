import { useState } from "react";
import api from "../services/api";
import { encryptPayload } from "../services/cryptoService";
import getAccessToken from "../services/auth";

export default function StudentForm({ onStudentAdded }) {
  const [student, setStudent] = useState({
    name: "",
    studentId: "",
    grade: "",
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setStudent({
      ...student,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // client-side validation
    const newErrors = {};
    if (!student.name || !/[A-Za-z]/.test(student.name)) {
      newErrors.name = "Name is required and must include letters";
    }
    if (!student.studentId || !/^\d+$/.test(String(student.studentId))) {
      newErrors.studentId = "Student ID is required and must be numeric";
    }
    if (!student.grade || !/[A-Za-z]/.test(student.grade)) {
      newErrors.grade = "Grade is required and should be text";
    }

    if (Object.keys(newErrors).length) {
      setErrors(newErrors);
      return;
    }

    setErrors({});

    try {
      // ensure we have a valid access token for protected endpoints
      const token = await getAccessToken();
      console.debug("StudentForm: token acquired", token?.slice?.(0, 20));

      // ensure studentId is sent as a number
      const payload = { ...student, studentId: Number(student.studentId) };
      const encrypted = await encryptPayload(payload);

      const res = await api.post("/students", encrypted);
      console.log("Add student response:", res);

      // notify parent so UI updates instantly
      if (onStudentAdded && res.data) onStudentAdded(res.data);

      setStudent({ name: "", studentId: "", grade: "" });
      alert("Student Added Securely ✅");
    } catch (err) {
      console.error("Failed to add student:", err);
      alert(
        "Failed to add student: " +
          (err.response?.data?.message || err.message),
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col md:flex-row gap-4 items-center"
    >
      {/* Name */}
      <div className="w-full md:flex-1">
        <input
          name="name"
          value={student.name}
          placeholder="Student Name"
          onChange={handleChange}
          className="w-full md:flex-1 border border-slate-300 rounded-lg px-4 py-2
        focus:outline-none focus:ring-2 focus:ring-indigo-400 transition"
        />
        {errors.name && (
          <div className="text-sm text-red-600 mt-1">{errors.name}</div>
        )}
      </div>

      {/* Student ID */}
      <div className="w-full md:flex-1">
        <input
          name="studentId"
          value={student.studentId}
          placeholder="Student ID"
          onChange={handleChange}
          className="w-full md:flex-1 border border-slate-300 rounded-lg px-4 py-2
        focus:outline-none focus:ring-2 focus:ring-indigo-400 transition"
        />
        {errors.studentId && (
          <div className="text-sm text-red-600 mt-1">{errors.studentId}</div>
        )}
      </div>

      {/* Grade */}
      <div className="w-full md:w-40">
        <input
          name="grade"
          value={student.grade}
          placeholder="Grade"
          onChange={handleChange}
          className="w-full md:w-40 border border-slate-300 rounded-lg px-4 py-2
        focus:outline-none focus:ring-2 focus:ring-indigo-400 transition"
        />
        {errors.grade && (
          <div className="text-sm text-red-600 mt-1">{errors.grade}</div>
        )}
      </div>

      {/* Button */}
      <button
        type="submit"
        className="w-full md:w-auto bg-indigo-600 text-white px-6 py-2 rounded-lg
        hover:bg-indigo-700 active:scale-95 transition font-medium shadow-md"
      >
        + Add Student
      </button>
    </form>
  );
}
