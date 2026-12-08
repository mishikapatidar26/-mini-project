import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "2mb" }));

const uploadDir = path.resolve("uploads");
fs.mkdirSync(uploadDir, { recursive: true });
app.use("/uploads", express.static(uploadDir));

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (_req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    cb(null, `${Date.now()}-${safeName}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    cb(null, ["image/jpeg", "image/png", "application/pdf"].includes(file.mimetype));
  }
});

const baseOptions = { timestamps: true };
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ["Super Admin", "College Admin", "Student", "Faculty", "College Staff", "Accounts Department", "Transport Department"], required: true },
  active: { type: Boolean, default: true }
}, baseOptions);
UserSchema.methods.comparePassword = function (password) { return bcrypt.compare(password, this.password); };

const Department = mongoose.model("Department", new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  code: { type: String, required: true, unique: true },
  hod: String,
  status: { type: String, default: "Active" }
}, baseOptions));
const Student = mongoose.model("Student", new mongoose.Schema({
  fullName: { type: String, required: true },
  enrollmentNumber: { type: String, required: true, unique: true, index: true },
  admissionNumber: String,
  department: { type: String, required: true },
  course: String,
  semester: String,
  academicSession: String,
  dateOfBirth: Date,
  gender: String,
  mobile: String,
  email: { type: String, required: true, unique: true, sparse: true, index: true, lowercase: true, trim: true },
  fatherName: String,
  motherName: String,
  guardianContact: String,
  permanentAddress: String,
  currentAddress: String,
  bloodGroup: String,
  status: { type: String, enum: ["Active", "Graduated", "Suspended", "Inactive"], default: "Active" },
  photo: String
}, baseOptions));
const Staff = mongoose.model("Staff", new mongoose.Schema({
  employeeId: { type: String, required: true, unique: true, index: true },
  fullName: { type: String, required: true },
  designation: { type: String, required: true },
  department: String,
  category: String,
  qualification: String,
  specialization: String,
  email: String,
  contactNumber: String,
  dateOfJoining: Date,
  employmentType: String,
  address: String,
  emergencyContact: String,
  employmentStatus: { type: String, default: "Active" },
  photo: String
}, baseOptions));
const User = mongoose.model("User", UserSchema);
const StudentFee = mongoose.model("StudentFee", new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true, index: true },
  enrollmentNumber: { type: String, required: true, index: true },
  department: String,
  semester: String,
  academicSession: String,
  tuitionFee: { type: Number, default: 0 },
  examinationFee: { type: Number, default: 0 },
  developmentFee: { type: Number, default: 0 },
  busFee: { type: Number, default: 0 },
  otherCharges: { type: Number, default: 0 },
  scholarship: { type: Number, default: 0 },
  totalFee: { type: Number, default: 0 },
  amountPaid: { type: Number, default: 0 },
  remainingBalance: { type: Number, default: 0 },
  status: { type: String, enum: ["Paid", "Partially Paid", "Unpaid"], default: "Unpaid" }
}, baseOptions));
const FeePayment = mongoose.model("FeePayment", new mongoose.Schema({
  studentFee: { type: mongoose.Schema.Types.ObjectId, ref: "StudentFee", required: true, index: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
  enrollmentNumber: String,
  amount: { type: Number, required: true, min: 1 },
  paymentMode: { type: String, enum: ["Cash", "Cheque", "UPI", "Bank Transfer"], default: "Cash" },
  receiptNumber: { type: String, unique: true, required: true },
  remarks: String,
  paidBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
}, baseOptions));
const BusRoute = mongoose.model("BusRoute", new mongoose.Schema({
  routeName: { type: String, required: true, unique: true },
  pickupPoints: [String],
  dropPoints: [String]
}, baseOptions));
const Bus = mongoose.model("Bus", new mongoose.Schema({
  busNumber: { type: String, required: true, unique: true },
  registrationNumber: String,
  capacity: Number,
  driverName: String,
  driverContact: String,
  route: { type: mongoose.Schema.Types.ObjectId, ref: "BusRoute" },
  availabilityStatus: { type: String, default: "Available" }
}, baseOptions));
const TransportAssignment = mongoose.model("TransportAssignment", new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
  enrollmentNumber: { type: String, required: true },
  bus: { type: mongoose.Schema.Types.ObjectId, ref: "Bus", required: true },
  route: { type: mongoose.Schema.Types.ObjectId, ref: "BusRoute" },
  pickupLocation: String,
  transportFee: Number,
  paymentStatus: { type: String, default: "Unpaid" }
}, baseOptions));
const AcademicCalendar = mongoose.model("AcademicCalendar", new mongoose.Schema({
  title: { type: String, required: true },
  type: { type: String, required: true },
  startDate: { type: Date, required: true },
  endDate: Date,
  academicSession: String,
  department: String,
  semester: String,
  description: String
}, baseOptions));
const CollegeEvent = mongoose.model("CollegeEvent", new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  category: String,
  poster: String,
  eventDate: { type: Date, required: true },
  startTime: String,
  endTime: String,
  venue: String,
  organizedBy: String,
  registrationDeadline: Date,
  status: { type: String, default: "Upcoming" }
}, baseOptions));
const EventRegistration = mongoose.model("EventRegistration", new mongoose.Schema({
  event: { type: mongoose.Schema.Types.ObjectId, ref: "CollegeEvent", required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true }
}, baseOptions));
const Announcement = mongoose.model("Announcement", new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  audience: { type: String, default: "All" },
  active: { type: Boolean, default: true }
}, baseOptions));
const Notification = mongoose.model("Notification", new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  title: String,
  message: String,
  read: { type: Boolean, default: false }
}, baseOptions));

function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role, email: user.email }, process.env.JWT_SECRET || "development-secret", { expiresIn: process.env.JWT_EXPIRES_IN || "1d" });
}

async function auth(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
  if (!token) return res.status(401).json({ success: false, message: "Authentication required" });
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET || "development-secret");
  } catch {
    return res.status(401).json({ success: false, message: "Invalid or expired session" });
  }
  try {
    const user = await User.findById(decoded.id);
    if (!user || !user.active) return res.status(401).json({ success: false, message: "This account is inactive or no longer exists" });
    req.user = { id: user.id, role: user.role, email: user.email };
    next();
  } catch (error) { next(error); }
}
function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role) && !roles.includes("*")) return res.status(403).json({ success: false, message: "You are not authorized for this action" });
    next();
  };
}
const adminRoles = ["Super Admin", "College Admin"];
const httpError = (message, statusCode) => Object.assign(new Error(message), { statusCode });

app.get("/api/health", (_req, res) => res.json({ success: true, message: "API operational" }));

app.post("/api/auth/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: "Email and password are required" });
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
    if (!user || !user.active || !(await user.comparePassword(password))) return res.status(401).json({ success: false, message: "Invalid email or password" });
    res.json({ success: true, data: { token: signToken(user), user: { id: user._id, name: user.name, email: user.email, role: user.role } } });
  } catch (error) { next(error); }
});
app.post("/api/auth/register", async (req, res, next) => {
  try {
    const enrollmentNumber = typeof req.body.enrollmentNumber === "string" ? req.body.enrollmentNumber.trim() : "";
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = req.body.password;
    if (!enrollmentNumber || !email || !password) {
      return res.status(400).json({ success: false, message: "Enrollment number, registered email, and password are required" });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, message: "Enter a valid email address" });
    }
    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({ success: false, message: "Password must contain at least 8 characters" });
    }
    const student = await Student.findOne({ enrollmentNumber, email, status: "Active" });
    if (!student) {
      return res.status(400).json({ success: false, message: "We could not verify an active student record with that enrollment number and registered email" });
    }
    if (await User.exists({ email })) {
      return res.status(409).json({ success: false, message: "An account already exists for this email. Please sign in instead." });
    }
    const user = await User.create({
      name: student.fullName,
      email,
      password: await bcrypt.hash(password, 12),
      role: "Student",
      active: true
    });
    res.status(201).json({
      success: true,
      message: "Student account created. You can now sign in.",
      data: { name: user.name, email: user.email, role: user.role }
    });
  } catch (error) { next(error); }
});
app.get("/api/auth/me", auth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    res.json({ success: true, data: user });
  } catch (error) { next(error); }
});
app.post("/api/auth/change-password", auth, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id).select("+password");
    if (!user || !(await user.comparePassword(currentPassword))) return res.status(400).json({ success: false, message: "Current password is incorrect" });
    if (!newPassword || newPassword.length < 8) return res.status(400).json({ success: false, message: "New password must contain at least 8 characters" });
    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();
    res.json({ success: true, message: "Password changed successfully" });
  } catch (error) { next(error); }
});
app.post("/api/auth/logout", auth, (_req, res) => res.json({ success: true, message: "Logged out successfully" }));

const assignableRoles = ["College Admin", "Student", "Faculty", "College Staff", "Accounts Department", "Transport Department"];
app.get("/api/users", auth, authorize(...adminRoles), async (_req, res, next) => {
  try {
    const users = await User.find().select("name email role active createdAt").sort({ createdAt: -1 });
    res.json({ success: true, data: users });
  } catch (error) { next(error); }
});
app.post("/api/users", auth, authorize(...adminRoles), async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password || !role) return res.status(400).json({ success: false, message: "Name, email, password, and role are required" });
    if (password.length < 8) return res.status(400).json({ success: false, message: "Password must contain at least 8 characters" });
    if (!assignableRoles.includes(role) && !(role === "Super Admin" && req.user.role === "Super Admin")) {
      return res.status(403).json({ success: false, message: "You cannot assign this role" });
    }
    const user = await User.create({ name, email: email.toLowerCase(), password: await bcrypt.hash(password, 12), role });
    res.status(201).json({
      success: true,
      data: { id: user._id, name: user.name, email: user.email, role: user.role, active: user.active },
      message: "User account created successfully"
    });
  } catch (error) { next(error); }
});
app.put("/api/users/:id", auth, authorize(...adminRoles), async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: "User account not found" });
    if ((user.role === "Super Admin" || req.body.role === "Super Admin") && req.user.role !== "Super Admin") {
      return res.status(403).json({ success: false, message: "Only a Super Admin can manage Super Admin accounts" });
    }
    if (req.user.id === user.id && req.body.active === false) {
      return res.status(400).json({ success: false, message: "You cannot deactivate your own account" });
    }
    if (req.body.role && !assignableRoles.includes(req.body.role) && !(req.body.role === "Super Admin" && req.user.role === "Super Admin")) {
      return res.status(403).json({ success: false, message: "You cannot assign this role" });
    }
    if (req.body.name !== undefined) user.name = req.body.name;
    if (req.body.email !== undefined) user.email = req.body.email.toLowerCase();
    if (req.body.role !== undefined) user.role = req.body.role;
    if (req.body.active !== undefined) user.active = Boolean(req.body.active);
    await user.save();
    res.json({
      success: true,
      data: { id: user._id, name: user.name, email: user.email, role: user.role, active: user.active },
      message: "User account updated successfully"
    });
  } catch (error) { next(error); }
});

function pickModelFields(model, body) {
  const allowedFields = Object.keys(model.schema.paths).filter(field => !["_id", "__v", "createdAt", "updatedAt"].includes(field));
  return Object.fromEntries(allowedFields.filter(field => Object.hasOwn(body, field)).map(field => [field, body[field]]));
}

function crud(model, options = {}) {
  const router = express.Router();
  const readRoles = options.readRoles || ["*"];
  const createRoles = options.createRoles || adminRoles;
  const updateRoles = options.updateRoles || adminRoles;
  const deleteRoles = options.deleteRoles || adminRoles;
  router.get("/", auth, authorize(...readRoles), async (req, res, next) => {
    try {
      const { page = 1, limit = 20, search = "", department, semester, status } = req.query;
      const query = {};
      if (search) {
        const fields = options.searchFields || ["name", "title", "fullName", "employeeId", "enrollmentNumber"];
        query.$or = fields.map(field => ({ [field]: { $regex: search, $options: "i" } }));
      }
      if (department) query.department = department;
      if (semester) query.semester = semester;
      if (status) query.status = status;
      const skip = (Number(page) - 1) * Number(limit);
      const [items, total] = await Promise.all([
        model.find(query).populate(options.populate || "").sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
        model.countDocuments(query)
      ]);
      res.json({ success: true, data: items, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) } });
    } catch (error) { next(error); }
  });
  router.get("/:id", auth, authorize(...readRoles), async (req, res, next) => {
    try {
      const item = await model.findById(req.params.id).populate(options.populate || "");
      if (!item) return res.status(404).json({ success: false, message: "Record not found" });
      res.json({ success: true, data: item });
    } catch (error) { next(error); }
  });
  router.post("/", auth, authorize(...createRoles), async (req, res, next) => {
    try {
      if (options.createGuard && !options.createGuard(req)) return res.status(403).json({ success: false, message: "Not authorized to create this record" });
      let payload = pickModelFields(model, req.body);
      if (options.prepareCreate) payload = await options.prepareCreate(payload, req);
      const item = await model.create(payload);
      res.status(201).json({ success: true, data: item, message: "Record created successfully" });
    } catch (error) { next(error); }
  });
  router.put("/:id", auth, authorize(...updateRoles), async (req, res, next) => {
    try {
      let payload = pickModelFields(model, req.body);
      if (options.prepareUpdate) {
        const existing = await model.findById(req.params.id);
        if (!existing) return res.status(404).json({ success: false, message: "Record not found" });
        payload = await options.prepareUpdate(payload, existing, req);
      }
      const item = await model.findByIdAndUpdate(req.params.id, payload, { new: true, runValidators: true });
      if (!item) return res.status(404).json({ success: false, message: "Record not found" });
      res.json({ success: true, data: item, message: "Record updated successfully" });
    } catch (error) { next(error); }
  });
  router.delete("/:id", auth, authorize(...deleteRoles), async (req, res, next) => {
    try {
      if (options.deleteGuard && !(await options.deleteGuard(req.params.id))) {
        return res.status(409).json({ success: false, message: "This record has related records and cannot be deleted" });
      }
      const item = await model.findByIdAndDelete(req.params.id);
      if (!item) return res.status(404).json({ success: false, message: "Record not found" });
      res.json({ success: true, message: "Record deleted successfully" });
    } catch (error) { next(error); }
  });
  return router;
}

const feeRoles = [...adminRoles, "Accounts Department"];
const transportRoles = [...adminRoles, "Transport Department"];
const calculateFeeTotals = values => {
  const tuitionFee = Number(values.tuitionFee || 0);
  const examinationFee = Number(values.examinationFee || 0);
  const developmentFee = Number(values.developmentFee || 0);
  const busFee = Number(values.busFee || 0);
  const otherCharges = Number(values.otherCharges || 0);
  const scholarship = Number(values.scholarship || 0);
  const totalFee = tuitionFee + examinationFee + developmentFee + busFee + otherCharges;
  const amountPaid = Number(values.amountPaid || 0);
  const remainingBalance = Math.max(0, totalFee - scholarship - amountPaid);
  return {
    totalFee,
    remainingBalance,
    status: remainingBalance === 0 ? "Paid" : amountPaid > 0 ? "Partially Paid" : "Unpaid"
  };
};
const feeCrudOptions = {
  readRoles: feeRoles,
  createRoles: feeRoles,
  updateRoles: feeRoles,
  deleteRoles: adminRoles,
  populate: "student",
  searchFields: ["enrollmentNumber"],
  prepareCreate: async payload => {
    const student = await Student.findOne({ enrollmentNumber: payload.enrollmentNumber, status: "Active" });
    if (!student) throw httpError("An active student with this enrollment number was not found", 400);
    const totals = calculateFeeTotals({ ...payload, amountPaid: 0 });
    return {
      ...payload,
      student: student._id,
      department: student.department,
      amountPaid: 0,
      ...totals
    };
  },
  prepareUpdate: (payload, existing) => {
    delete payload.amountPaid;
    delete payload.remainingBalance;
    delete payload.status;
    delete payload.student;
    delete payload.enrollmentNumber;
    const updatedValues = { ...existing.toObject(), ...payload };
    const totals = calculateFeeTotals(updatedValues);
    if (totals.totalFee - Number(updatedValues.scholarship || 0) < Number(existing.amountPaid || 0)) {
      throw httpError("Updated fee amounts cannot be lower than the amount already paid", 400);
    }
    return { ...payload, ...totals };
  },
  deleteGuard: async id => !(await FeePayment.exists({ studentFee: id }))
};
app.use("/api/students", crud(Student, { readRoles: adminRoles, searchFields: ["fullName", "enrollmentNumber", "email"] }));
app.use("/api/staff", crud(Staff, { readRoles: adminRoles, searchFields: ["fullName", "employeeId", "designation"] }));
app.use("/api/departments", crud(Department, { readRoles: [...adminRoles, "Faculty"], searchFields: ["name", "code"] }));
app.use("/api/buses", crud(Bus, { readRoles: transportRoles, createRoles: transportRoles, updateRoles: transportRoles, populate: "route", searchFields: ["busNumber", "registrationNumber", "driverName"] }));
app.use("/api/routes", crud(BusRoute, { readRoles: transportRoles, createRoles: transportRoles, updateRoles: transportRoles, searchFields: ["routeName"] }));
app.use("/api/transport/assignments", crud(TransportAssignment, { readRoles: transportRoles, createRoles: transportRoles, updateRoles: transportRoles, populate: "student bus route", searchFields: ["enrollmentNumber"] }));
app.use("/api/calendar", crud(AcademicCalendar, { readRoles: ["*"], createRoles: adminRoles, updateRoles: adminRoles, deleteRoles: adminRoles, searchFields: ["title", "type", "academicSession"] }));
app.use("/api/events", crud(CollegeEvent, { readRoles: ["*"], createRoles: adminRoles, updateRoles: adminRoles, deleteRoles: adminRoles, searchFields: ["title", "category", "venue"] }));
app.use("/api/announcements", crud(Announcement, { readRoles: ["*"], createRoles: adminRoles, updateRoles: adminRoles, deleteRoles: adminRoles, searchFields: ["title", "content"] }));
app.use("/api/fees", crud(StudentFee, feeCrudOptions));

app.post("/api/fees/payments", auth, authorize(...adminRoles, "Accounts Department"), async (req, res, next) => {
  try {
    const { studentFeeId, amount, paymentMode, remarks } = req.body;
    const fee = await StudentFee.findById(studentFeeId);
    if (!fee) return res.status(404).json({ success: false, message: "Fee record not found" });
    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) return res.status(400).json({ success: false, message: "Payment amount must be greater than zero" });
    const payment = await FeePayment.create({
      studentFee: fee._id, student: fee.student, enrollmentNumber: fee.enrollmentNumber,
      amount: Number(amount), paymentMode, remarks, receiptNumber: `REC-${new mongoose.Types.ObjectId()}`, paidBy: req.user.id
    });
    try {
      const updatedFee = await StudentFee.findOneAndUpdate(
        { _id: fee._id, remainingBalance: { $gte: Number(amount) } },
        [
          { $set: {
            amountPaid: { $add: [{ $ifNull: ["$amountPaid", 0] }, Number(amount)] },
            remainingBalance: { $subtract: ["$remainingBalance", Number(amount)] }
          } },
          { $set: { status: { $cond: [{ $lte: ["$remainingBalance", 0] }, "Paid", "Partially Paid"] } } }
        ],
        { new: true }
      );
      if (!updatedFee) {
        await payment.deleteOne();
        return res.status(400).json({ success: false, message: "Payment exceeds the remaining balance" });
      }
    } catch (error) {
      await payment.deleteOne();
      throw error;
    }
    res.status(201).json({ success: true, data: payment, message: "Payment recorded successfully" });
  } catch (error) { next(error); }
});
app.get("/api/fees/payment-records/:feeId", auth, authorize(...feeRoles), async (req, res, next) => {
  try {
    const fee = await StudentFee.findById(req.params.feeId);
    if (!fee) return res.status(404).json({ success: false, message: "Fee record not found" });
    const payments = await FeePayment.find({ studentFee: fee._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: payments });
  } catch (error) { next(error); }
});
app.post("/api/transport/assign", auth, authorize(...adminRoles, "Transport Department"), async (req, res, next) => {
  try {
    const assignment = await TransportAssignment.create(req.body);
    res.status(201).json({ success: true, data: assignment });
  } catch (error) { next(error); }
});

app.post("/api/upload", auth, authorize(...adminRoles, "Accounts Department", "Transport Department", "College Staff", "Faculty"), upload.single("file"), (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: "A valid JPG, PNG, or PDF file is required" });
  res.status(201).json({ success: true, data: { url: `/uploads/${req.file.filename}` } });
});

app.post("/api/events/:id/register", auth, authorize("Student"), async (req, res, next) => {
  try {
    const event = await CollegeEvent.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: "Event not found" });
    if (event.eventDate < new Date() || (event.registrationDeadline && event.registrationDeadline < new Date())) {
      return res.status(400).json({ success: false, message: "Registration for this event is closed" });
    }
    const user = await User.findById(req.user.id);
    const student = await Student.findOne({ email: user.email });
    if (!student) return res.status(404).json({ success: false, message: "Student profile not found" });
    const registration = await EventRegistration.findOneAndUpdate(
      { event: req.params.id, student: student._id },
      { event: req.params.id, student: student._id },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    res.status(201).json({ success: true, data: registration, message: "Registration successful" });
  } catch (error) { next(error); }
});

app.get("/api/dashboard", auth, authorize(...adminRoles), async (req, res, next) => {
  try {
    const [students, faculty, staff, departments, fees, pendingFees, events, buses, routes, announcements, calendar, departmentDistribution, feeDistribution] = await Promise.all([
      Student.countDocuments({ status: "Active" }),
      Staff.countDocuments({ category: { $regex: "Professor|Lecturer|Faculty|HOD", $options: "i" } }),
      Staff.countDocuments(),
      Department.countDocuments(),
      StudentFee.aggregate([{ $group: { _id: null, collected: { $sum: "$amountPaid" }, pending: { $sum: "$remainingBalance" } } }]),
      StudentFee.countDocuments({ status: { $in: ["Unpaid", "Partially Paid"] } }),
      CollegeEvent.countDocuments(),
      Bus.countDocuments(),
      BusRoute.countDocuments(),
      Announcement.find({ active: true }).sort({ createdAt: -1 }).limit(5),
      AcademicCalendar.find({ $or: [{ endDate: { $gte: new Date() } }, { endDate: null, startDate: { $gte: new Date() } }] }).sort({ startDate: 1 }).limit(6),
      Student.aggregate([
        { $match: { status: "Active" } },
        { $group: { _id: "$department", students: { $sum: 1 } } },
        { $sort: { students: -1 } }
      ]),
      StudentFee.aggregate([
        { $group: { _id: null, collected: { $sum: "$amountPaid" }, pending: { $sum: "$remainingBalance" } } },
        { $project: { _id: 0, collected: 1, pending: 1 } }
      ])
    ]);
    res.json({
      success: true,
      data: {
        stats: {
          students,
          faculty,
          staff,
          departments,
          collectedFees: fees[0]?.collected || 0,
          pendingFees: pendingFees,
          pendingFeeAmount: fees[0]?.pending || 0,
          events,
          buses,
          routes
        },
        recentStudents: await Student.find().sort({ createdAt: -1 }).limit(5),
        upcomingEvents: await CollegeEvent.find({ eventDate: { $gte: new Date() } }).sort({ eventDate: 1 }).limit(5),
        departmentDistribution: departmentDistribution.map(item => ({ name: item._id || "Unassigned", students: item.students })),
        feeDistribution: feeDistribution[0] || { collected: 0, pending: 0 },
        announcements,
        calendar
      }
    });
  } catch (error) { next(error); }
});

app.get("/api/dashboard/student", auth, authorize("Student"), async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    const student = await Student.findOne({ email: user.email });
    const fee = student ? await StudentFee.findOne({ student: student._id }) : null;
    const transport = student ? await TransportAssignment.findOne({ student: student._id }).populate("bus route") : null;
    res.json({
      success: true,
      data: {
        student,
        fee,
        transport,
        feePayments: fee ? await FeePayment.find({ studentFee: fee._id }).sort({ createdAt: -1 }) : [],
        calendar: await AcademicCalendar.find({ $or: [{ endDate: { $gte: new Date() } }, { endDate: null, startDate: { $gte: new Date() } }] }).sort({ startDate: 1 }).limit(10),
        events: await CollegeEvent.find({ eventDate: { $gte: new Date() } }).sort({ eventDate: 1 }).limit(5),
        announcements: await Announcement.find({ active: true }).sort({ createdAt: -1 }).limit(5)
      }
    });
  } catch (error) { next(error); }
});

app.get("/api/dashboard/employee", auth, authorize("Faculty", "College Staff", "Accounts Department", "Transport Department"), async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    const staff = await Staff.findOne({ email: user.email });
    res.json({
      success: true,
      data: {
        staff,
        calendar: await AcademicCalendar.find({ $or: [{ endDate: { $gte: new Date() } }, { endDate: null, startDate: { $gte: new Date() } }] }).sort({ startDate: 1 }).limit(10),
        events: await CollegeEvent.find({ eventDate: { $gte: new Date() } }).sort({ eventDate: 1 }).limit(5),
        announcements: await Announcement.find({ active: true }).sort({ createdAt: -1 }).limit(5)
      }
    });
  } catch (error) { next(error); }
});

// Serve the built frontend from the same origin as the API in production.
const frontendDist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../frontend/dist");
app.use(express.static(frontendDist));
app.get(/^(?!\/api(?:\/|$)).*/, (_req, res, next) => {
  res.sendFile(path.join(frontendDist, "index.html"), error => {
    if (error) next();
  });
});

app.use((error, _req, res, _next) => {
  console.error(error);
  const status = error.statusCode || (error.name === "ValidationError" ? 400 : (error.code === 11000 ? 409 : 500));
  const message = error.code === 11000 ? "A record with this unique value already exists" : (error.message || "Internal server error");
  res.status(status).json({ success: false, message });
});

const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/sdbce_college_management";
mongoose.connect(mongoUri).then(() => {
  return Student.syncIndexes();
}).then(() => {
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`SDBCE CMS API running on http://localhost:${port}`));
}).catch(error => {
  console.error("MongoDB startup failed:", error.message);
  process.exit(1);
});
