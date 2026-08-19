import { demoStudents } from "../data/users.js";

const key = "kalvi-kal-students-v1";

export function loadStudents() {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "[]");
    return [...demoStudents, ...saved];
  } catch {
    return demoStudents;
  }
}

export function saveStudent(student) {
  const current = loadStudents().filter((item) => !demoStudents.some((demo) => demo.id === item.id));
  const next = [...current, student];
  localStorage.setItem(key, JSON.stringify(next));
  return next;
}
