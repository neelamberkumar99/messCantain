
const mongoose = require('mongoose');
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);
const User = require('./models/User');
const Student = require('./models/Student');
const Hostel = require('./models/Hostel');
const DietLog = require('./models/DietLog');

async function checkData() {
  await mongoose.connect('mongodb+srv://neelambarkumar966_db_user:N12345678%40sn@cluster0.b6185mr.mongodb.net/?appName=Cluster0');
  
  const hostels = await Hostel.find();
  console.log('Hostels:', hostels.length);
  hostels.forEach(h => console.log(`- ${h.name} (_id: ${h._id}, contractorId: ${h.contractorId})`));

  const contractors = await User.find({ role: 'contractor' });
  console.log('Contractors:', contractors.length);
  contractors.forEach(c => console.log(`- ${c.name} (_id: ${c._id}, hostelId: ${c.hostelId})`));

  const students = await Student.find();
  console.log('Students:', students.length);
  const hostelGroups = {};
  students.forEach(s => {
    hostelGroups[s.hostelId] = (hostelGroups[s.hostelId] || 0) + 1;
  });
  console.log('Students by Hostel:', hostelGroups);

  const bills = await require('./models/Bill').find();
  console.log('Bills:', bills.length);
  bills.forEach(b => console.log(`- _id: ${b._id}, Student: ${b.studentId}, Month/Year: ${b.month}/${b.year}, Total: ${b.totalAmount}, Status: ${b.status}, PaidAt: ${b.paidAt}`));

  const payments = await require('./models/Payment').find();
  console.log('Payments:', payments.length);
  payments.forEach(p => console.log(`- _id: ${p._id}, Student: ${p.studentId}, Bill: ${p.billId}, Amount: ${p.amount}, Status: ${p.status}, PaidAt: ${p.paidAt}`));

  process.exit();
}

checkData();
