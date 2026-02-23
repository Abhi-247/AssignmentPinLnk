import { useEffect, useState } from "react";
import api from "../services/api";
import { encryptPayload } from "../services/cryptoService";

export default function StudentTable({ students: propStudents, refresh }) {
  const [students, setStudents] = useState(propStudents || []);

  useEffect(() => {
    if (propStudents) {
      setStudents(propStudents);
    } else {
      fetchStudents();
    }
  }, [propStudents]);

  /* ---------------- FETCH STUDENTS ---------------- */
  const fetchStudents = async () => {
    try {
      const res = await api.get("/students");
      setStudents(res.data);
    } catch (err) {
      console.error("Failed to fetch students", err);
    }
  };

  /* ---------------- EDIT STUDENT ---------------- */
  const handleEdit = async (s) => {
    const name = prompt("Name:", s.name);
    if (name === null) return;

    const studentId = prompt("Student ID:", s.studentId);
    if (studentId === null) return;

    const grade = prompt("Grade:", s.grade);
    if (grade === null) return;

    if (!name.trim() || !grade.trim()) {
      alert("Name and Grade are required");
      return;
    }

    try {
      const payload = {
        name: name.trim(),
        studentId: Number(studentId),
        grade: grade.trim(),
      };

      // encrypt before sending
      const encrypted = await encryptPayload(payload);

      const res = await api.put(`/students/${s._id}`, encrypted);

      // update UI instantly
      setStudents((prev) =>
        prev.map((p) => (p._id === s._id ? res.data : p))
      );

      if (refresh) refresh();
    } catch (err) {
      console.error("Edit failed", err);
      alert("Edit failed");
    }
  };

  /* ---------------- DELETE STUDENT ---------------- */
  const handleDelete = async (id) => {
    if (!confirm("Delete this student?")) return;

    try {
      await api.delete(`/students/${id}`);

      setStudents((prev) => prev.filter((s) => s._id !== id));

      if (refresh) refresh();
    } catch (err) {
      console.error("Delete failed", err);
      alert("Delete failed");
    }
  };

  /* ---------------- UI ---------------- */
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        {/* Header */}
        <thead>
          <tr className="bg-slate-100 text-slate-700 text-left">
            <th className="p-3 font-semibold">Name</th>
            <th className="p-3 font-semibold">Student ID</th>
            <th className="p-3 font-semibold">Grade</th>
            <th className="p-3 font-semibold text-right">Actions</th>
          </tr>
        </thead>

        {/* Body */}
        <tbody>
          {students.length > 0 ? (
            students.map((s) => (
              <tr
                key={s._id}
                className="border-b hover:bg-indigo-50 transition"
              >
                <td className="p-3">{s.name}</td>
                <td className="p-3">{s.studentId}</td>
                <td className="p-3 font-medium text-indigo-600">
                  {s.grade}
                </td>

                {/* ✅ ACTION BUTTONS */}
                <td className="p-3 text-right">
                  <button
                    onClick={() => handleEdit(s)}
                    className="text-sm text-indigo-600 hover:underline mr-4"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(s._id)}
                    className="text-sm text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="4" className="text-center p-6 text-slate-400">
                No students added yet
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Refresh Button */}
      {!propStudents && (
        <div className="mt-4 text-right">
          <button
            onClick={fetchStudents}
            className="text-sm text-indigo-600 hover:underline"
          >
            Refresh
          </button>
        </div>
      )}
    </div>
  );
}