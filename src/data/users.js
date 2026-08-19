export const demoAccounts = [
  { id: "student-demo", role: "student", email: "student@kalvikal.demo", label: "Student" },
  { id: "staff-demo", role: "staff", email: "staff@kalvikal.demo", label: "Staff" },
  { id: "parent-demo", role: "caregiver", email: "parent@kalvikal.demo", label: "Parent / Caregiver" },
  { id: "admin-demo", role: "admin", email: "admin@kalvikal.demo", label: "Admin" },
];

export const staffUsers = [
  { id: "staff-uma", name: "Meena Rao", email: "staff@kalvikal.demo", role: "staff" },
];

export const caregiverUsers = [
  { id: "parent-arjun", name: "Lakshmi Kumar", email: "parent@kalvikal.demo", role: "caregiver" },
];

export const demoStudents = [
  {
    id: "arjun",
    name: "Arjun",
    age: 10,
    group: "Class 5 - Learning Group A",
    preferredLanguage: "English",
    accessibilityPreference: "Vision Support",
    parentId: "parent-arjun",
    staffId: "staff-uma",
    avatar: "AR",
    currentMonth: "January",
    status: "Active",
  },
  {
    id: "aarav",
    name: "Aarav",
    age: 9,
    group: "Class 4 - Learning Group B",
    preferredLanguage: "Tamil",
    accessibilityPreference: "General Accessibility",
    parentId: "parent-arjun",
    staffId: "staff-uma",
    avatar: "AA",
    currentMonth: "February",
    status: "Active",
  },
  {
    id: "nila",
    name: "Nila",
    age: 11,
    group: "Class 6 - Learning Group A",
    preferredLanguage: "English",
    accessibilityPreference: "Hearing Support",
    parentId: "parent-arjun",
    staffId: "staff-uma",
    avatar: "NI",
    currentMonth: "March",
    status: "Active",
  },
];

export function findStudent(studentId = "arjun") {
  return demoStudents.find((student) => student.id === studentId) || demoStudents[0];
}

export function studentsForStaff(staffId = "staff-uma") {
  return demoStudents.filter((student) => student.staffId === staffId);
}

export function studentsForCaregiver(parentId = "parent-arjun") {
  return demoStudents.filter((student) => student.parentId === parentId);
}
