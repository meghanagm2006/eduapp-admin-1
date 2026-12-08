/**
 * OPTIONAL demo seeder - inserts a demo admin account and sample students
 * into your real MongoDB database so the dashboard has data to show.
 *
 *   npm run seed            -> adds demo data (skips records that already exist)
 *   npm run seed -- --fresh -> deletes ALL students first, then seeds
 *
 * Demo login:  admin@college.edu / Admin@123
 */
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Student = require('../models/Student');

const FIRST = ['Aarav', 'Diya', 'Vihaan', 'Ananya', 'Arjun', 'Ishita', 'Kabir', 'Meera', 'Rohan', 'Saanvi', 'Aditya', 'Priya', 'Karan', 'Neha', 'Rahul', 'Sneha', 'Vikram', 'Pooja', 'Siddharth', 'Kavya', 'Nikhil', 'Riya', 'Yash', 'Tanvi'];
const LAST = ['Sharma', 'Patel', 'Reddy', 'Iyer', 'Gupta', 'Nair', 'Singh', 'Menon', 'Joshi', 'Kulkarni', 'Das', 'Verma'];
const COURSES = {
  'B.Tech Computer Science': ['Data Structures', 'Operating Systems', 'DBMS', 'Computer Networks', 'Mathematics'],
  'B.Tech Electronics': ['Digital Electronics', 'Signals & Systems', 'Microprocessors', 'Mathematics'],
  'BCA': ['Programming in C', 'Web Technologies', 'DBMS', 'Statistics'],
  'B.Sc Physics': ['Mechanics', 'Optics', 'Thermodynamics', 'Mathematics'],
};

// Deterministic pseudo-random so every run produces the same data
let seed = 42;
const rand = () => {
  seed = (seed * 9301 + 49297) % 233280;
  return seed / 233280;
};
const between = (min, max) => Math.round(min + rand() * (max - min));

async function run() {
  await connectDB();

  if (process.argv.includes('--fresh')) {
    await Student.deleteMany({});
    console.log('🧹 Removed existing students');
  }

  let admin = await User.findOne({ email: 'admin@college.edu' });
  if (!admin) {
    admin = new User({ name: 'Admin User', email: 'admin@college.edu', role: 'admin' });
    await admin.setPassword('Admin@123');
    await admin.save();
    console.log('👤 Created demo admin: admin@college.edu / Admin@123');
  } else {
    console.log('👤 Demo admin already exists');
  }

  const courseNames = Object.keys(COURSES);
  let created = 0;

  for (let i = 0; i < FIRST.length; i += 1) {
    const course = courseNames[i % courseNames.length];
    const name = `${FIRST[i]} ${LAST[i % LAST.length]}`;
    const rollNumber = `24${['CS', 'EC', 'CA', 'PH'][i % 4]}${String(i + 1).padStart(3, '0')}`;
    const email = `${FIRST[i].toLowerCase()}.${LAST[i % LAST.length].toLowerCase()}${i + 1}@college.edu`;

    if (await Student.exists({ rollNumber })) continue;

    const strength = between(35, 95);
    await Student.create({
      name,
      rollNumber,
      email,
      phone: `+91 98${between(10000000, 99999999)}`,
      course,
      semester: between(1, 8),
      subjects: COURSES[course].map((subject) => ({
        name: subject,
        marks: Math.min(100, Math.max(15, strength + between(-12, 12))),
      })),
      enrollmentDate: new Date(2022 + (i % 3), between(5, 8), between(1, 28)),
      isActive: rand() > 0.15,
      createdBy: admin._id,
    });
    created += 1;
  }

  console.log(`🎓 Inserted ${created} student(s)`);
  await mongoose.connection.close();
  process.exit(0);
}

run().catch(async (err) => {
  console.error('Seeding failed:', err);
  await mongoose.connection.close();
  process.exit(1);
});
