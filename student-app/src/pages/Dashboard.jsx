import { useEffect, useState } from "react";
import StudentForm from "../components/StudentForm";
import StudentTable from "../components/StudentTable";
import api from "../services/api";

export default function Dashboard() {
  const [students, setStudents] = useState([]);

  const fetchStudents = async () => {
    try {
      const res = await api.get("/students");
      setStudents(res.data);
    } catch (e) {
      console.error("Failed to fetch students", e.message || e);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleStudentAdded = (student) => {
    // prepend to list for instant feedback
    setStudents((prev) => [student, ...prev]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-slate-100 p-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-slate-800">
          Student Management System
        </h1>
        <p className="text-slate-500 mt-2">
          Secure CRUD with OAuth & Encryption
        </p>
      </div>

      {/* Main Container */}
      <div className="flex flex-col gap-8 max-w-5xl mx-auto">
        {/* Add Student Section */}
        <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition">
          <h2 className="text-xl font-semibold text-slate-700 mb-4">
            Add Student Details
          </h2>

          <StudentForm onStudentAdded={handleStudentAdded} />
        </div>

        {/* Table Section */}
        <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition overflow-x-auto">
          <h2 className="text-xl font-semibold text-slate-700 mb-4">
            Student Records
          </h2>

          <StudentTable students={students} refresh={fetchStudents} />
        </div>
      </div>
    </div>
  );
}
