import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";

dotenv.config();
const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/sdbce_college_management";
await mongoose.connect(uri);

const userSchema = new mongoose.Schema({
  name: String, email: { type: String, unique: true }, password: String,
  role: String, active: { type: Boolean, default: true }
}, { timestamps: true, strict: false });
const User = mongoose.model("User", userSchema);
const Department = mongoose.model("Department", new mongoose.Schema({ name: String, code: String, hod: String, status: String }, { strict: false }));
const Student = mongoose.model("Student", new mongoose.Schema({}, { strict: false, timestamps: true }));
const Staff = mongoose.model("Staff", new mongoose.Schema({}, { strict: false, timestamps: true }));
const BusRoute = mongoose.model("BusRoute", new mongoose.Schema({}, { strict: false, timestamps: true }));
const Bus = mongoose.model("Bus", new mongoose.Schema({}, { strict: false, timestamps: true }));
const StudentFee = mongoose.model("StudentFee", new mongoose.Schema({}, { strict: false, timestamps: true }));
const AcademicCalendar = mongoose.model("AcademicCalendar", new mongoose.Schema({}, { strict: false, timestamps: true }));
const CollegeEvent = mongoose.model("CollegeEvent", new mongoose.Schema({}, { strict: false, timestamps: true }));
const Announcement = mongoose.model("Announcement", new mongoose.Schema({}, { strict: false, timestamps: true }));
const FeePayment = mongoose.model("FeePayment", new mongoose.Schema({}, { strict: false, timestamps: true }));
const TransportAssignment = mongoose.model("TransportAssignment", new mongoose.Schema({}, { strict: false, timestamps: true }));

const daysFromToday = days => new Date(Date.now() + days * 24 * 60 * 60 * 1000);
const now = new Date();
const sessionStartYear = now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1;
const academicSession = `${sessionStartYear}-${String(sessionStartYear + 1).slice(-2)}`;

const hasExistingData = (await Promise.all(
  [User, Department, Student, Staff, BusRoute, Bus, StudentFee, AcademicCalendar, CollegeEvent, Announcement, FeePayment, TransportAssignment]
    .map(model => model.exists({}))
)).some(Boolean);
if (hasExistingData) {
  console.log("Seed skipped: the database already contains CMS data. Existing records were left unchanged.");
  await mongoose.disconnect();
  process.exit(0);
}

const superPassword = await bcrypt.hash(process.env.SUPER_ADMIN_PASSWORD || "Admin@123", 12);
const adminPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || "Admin@123", 12);
await User.insertMany([
  { name: "Super Administrator", email: (process.env.SUPER_ADMIN_EMAIL || "superadmin@sdbce.edu").toLowerCase(), password: superPassword, role: "Super Admin" },
  { name: "College Administrator", email: (process.env.ADMIN_EMAIL || "admin@sdbce.edu").toLowerCase(), password: adminPassword, role: "College Admin" }
]);

const departments = await Department.insertMany([
  { name: "Computer Science & Engineering", code: "CSE", hod: "Dr. R. Sharma", status: "Active" },
  { name: "Mechanical Engineering", code: "ME", hod: "Dr. A. Patel", status: "Active" },
  { name: "Civil Engineering", code: "CE", hod: "Dr. M. Singh", status: "Active" },
  { name: "Electrical Engineering", code: "EE", hod: "Dr. S. Jain", status: "Active" }
]);
const students = await Student.insertMany([
  { fullName: "Aarav Sharma", enrollmentNumber: "SDBCE-2026-CSE-001", admissionNumber: "ADM-001", department: "Computer Science & Engineering", course: "B.Tech CSE", semester: "4", academicSession, gender: "Male", mobile: "9876543210", email: "student@sdbce.edu", fatherName: "Rajesh Sharma", motherName: "Anita Sharma", status: "Active" },
  { fullName: "Siya Patel", enrollmentNumber: "SDBCE-2026-ME-002", admissionNumber: "ADM-002", department: "Mechanical Engineering", course: "B.Tech ME", semester: "6", academicSession, gender: "Female", mobile: "9876543211", email: "siya@sdbce.edu", status: "Active" },
  { fullName: "Vivaan Singh", enrollmentNumber: "SDBCE-2026-CE-003", admissionNumber: "ADM-003", department: "Civil Engineering", course: "B.Tech CE", semester: "2", academicSession, gender: "Male", mobile: "9876543212", email: "vivaan@sdbce.edu", status: "Active" }
]);
await User.create({ name: "Aarav Sharma", email: "student@sdbce.edu", password: await bcrypt.hash("Student@123", 12), role: "Student" });

await Staff.insertMany([
  { employeeId: "EMP-001", fullName: "Dr. R. Sharma", designation: "HOD", department: "Computer Science & Engineering", category: "HOD", qualification: "Ph.D.", specialization: "Artificial Intelligence", email: "faculty@sdbce.edu", employmentStatus: "Active" },
  { employeeId: "EMP-002", fullName: "Neha Verma", designation: "Accounts Officer", department: "Accounts", category: "Accounts Staff", email: "accounts@sdbce.edu", employmentStatus: "Active" },
  { employeeId: "EMP-003", fullName: "Manoj Yadav", designation: "Transport Officer", department: "Transport", category: "Transport Staff", email: "transport@sdbce.edu", employmentStatus: "Active" }
]);
await User.create({ name: "Dr. R. Sharma", email: "faculty@sdbce.edu", password: await bcrypt.hash("Faculty@123", 12), role: "Faculty" });
await User.create({ name: "Neha Verma", email: "accounts@sdbce.edu", password: await bcrypt.hash("Staff@123", 12), role: "Accounts Department" });
await User.create({ name: "Manoj Yadav", email: "transport@sdbce.edu", password: await bcrypt.hash("Staff@123", 12), role: "Transport Department" });

const routes = await BusRoute.insertMany([
  { routeName: "Route 1 - Vijay Nagar", pickupPoints: ["Geeta Bhawan", "Palasia", "Vijay Nagar"], dropPoints: ["College"] },
  { routeName: "Route 2 - Rajendra Nagar", pickupPoints: ["Rajendra Nagar", "Navlakha"], dropPoints: ["College"] }
]);
await Bus.insertMany([
  { busNumber: "BUS-01", registrationNumber: "MP09-AB-1234", capacity: 45, driverName: "Rakesh Kumar", driverContact: "9876500001", route: routes[0]._id, availabilityStatus: "Available" },
  { busNumber: "BUS-02", registrationNumber: "MP09-CD-5678", capacity: 40, driverName: "Suresh Rao", driverContact: "9876500002", route: routes[1]._id, availabilityStatus: "Available" }
]);

const fee = await StudentFee.create({
  student: students[0]._id, enrollmentNumber: students[0].enrollmentNumber,
  department: students[0].department, semester: "4", academicSession,
  tuitionFee: 55000, examinationFee: 3500, developmentFee: 4500, busFee: 12000, otherCharges: 1000,
  scholarship: 5000, totalFee: 76000, amountPaid: 30000, remainingBalance: 41000, status: "Partially Paid"
});
await FeePayment.create({
  studentFee: fee._id, student: students[0]._id, enrollmentNumber: students[0].enrollmentNumber,
  amount: 30000, paymentMode: "Bank Transfer", receiptNumber: "REC-SEED-001", remarks: "Initial installment"
});
await TransportAssignment.create({
  student: students[0]._id,
  enrollmentNumber: students[0].enrollmentNumber,
  bus: (await Bus.findOne({ busNumber: "BUS-01" }))._id,
  route: routes[0]._id,
  pickupLocation: "Vijay Nagar",
  transportFee: 12000,
  paymentStatus: "Unpaid"
});

await AcademicCalendar.insertMany([
  { title: "Semester Classes Begin", type: "Academic", startDate: daysFromToday(7), endDate: daysFromToday(7), academicSession, department: "All", semester: "All" },
  { title: "Internal Assessment I", type: "Examination", startDate: daysFromToday(30), endDate: daysFromToday(34), academicSession },
  { title: "Winter Break", type: "Holiday", startDate: daysFromToday(45), endDate: daysFromToday(50), academicSession }
]);
await CollegeEvent.insertMany([
  { title: "National Technical Symposium", description: "Annual inter-college technical project showcase.", category: "Hackathons", eventDate: daysFromToday(14), startTime: "09:30", endTime: "16:00", venue: "Main Auditorium", organizedBy: "CSE Department", status: "Upcoming" },
  { title: "Annual Cultural Fest", description: "A day of music, dance, and student performances.", category: "Cultural Events", eventDate: daysFromToday(21), venue: "College Ground", organizedBy: "Student Council", status: "Upcoming" }
]);
await Announcement.insertMany([
  { title: "Internal Assessment Schedule Published", content: "Please check the academic calendar for the updated examination schedule.", audience: "All", active: true },
  { title: "Scholarship Applications Open", content: "Eligible students may submit applications to the accounts office.", audience: "Students", active: true }
]);

console.log("MongoDB seed completed successfully");
console.log("Accounts:");
console.log("- superadmin@sdbce.edu / Admin@123");
console.log("- admin@sdbce.edu / Admin@123");
console.log("- student@sdbce.edu / Student@123");
console.log("- faculty@sdbce.edu / Faculty@123");
await mongoose.disconnect();
