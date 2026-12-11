/**
 * Attendance Tracker - Employee Time & Attendance Web Application
 *
 * Built with: Node.js, Express.js, EJS, HTML, CSS, JavaScript
 * Data is stored in-memory (dummy data objects/arrays) as required.
 *
 * Run: node app.js
 * Then open: http://localhost:3000
 */

const express = require('express');
const session = require('express-session');
const methodOverride = require('method-override');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// ---------------------------------------------------------------------------
// View engine setup
// ---------------------------------------------------------------------------
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// ---------------------------------------------------------------------------
// Built-in middleware
// ---------------------------------------------------------------------------
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));

// ---------------------------------------------------------------------------
// Session middleware
// ---------------------------------------------------------------------------
app.use(
  session({
    secret: 'attendance-tracker-secret-key-change-in-production',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false, // set true in production over HTTPS
      maxAge: 1000 * 60 * 60 * 8, // 8 hours
    },
  })
);

// ---------------------------------------------------------------------------
// Dummy data (in-memory, as required by the problem statement)
// ---------------------------------------------------------------------------

/**
 * Employees.
 * password values are plain-text for simplicity in this demo application.
 * In a real application, passwords would be hashed.
 */
const employees = [
  {
    id: 1,
    username: 'jdoe',
    password: 'password123',
    name: 'John Doe',
    email: 'john.doe@example.com',
    role: 'employee',
  },
  {
    id: 2,
    username: 'asmith',
    password: 'password123',
    name: 'Alice Smith',
    email: 'alice.smith@example.com',
    role: 'employee',
  },
  {
    id: 3,
    username: 'admin',
    password: 'admin123',
    name: 'Administrator',
    email: 'admin@example.com',
    role: 'admin',
  },
];

/**
 * Shift / time entries.
 * Each entry represents one work shift for one employee on one date.
 *
 * Fields:
 *   id             - unique entry id
 *   employeeId     - references employees[].id
 *   date           - 'YYYY-MM-DD' string of the shift date
 *   clockIn        - ISO timestamp string or null
 *   clockOut       - ISO timestamp string or null
 *   breakStart     - ISO timestamp string or null
 *   breakEnd       - ISO timestamp string or null
 *   breakDuration  - total break minutes (number)
 *   totalHours     - total worked hours excluding breaks (number, 2 decimals)
 *   status         - 'active' | 'completed'
 *   audit          - array of { action, timestamp, by } change records
 */
const shifts = [
  {
    id: 101,
    employeeId: 1,
    date: '2026-12-01',
    clockIn: '2026-12-01T09:00:00',
    clockOut: '2026-12-01T17:00:00',
    breakStart: '2026-12-01T12:00:00',
    breakEnd: '2026-12-01T12:30:00',
    breakDuration: 30,
    totalHours: 7.5,
    status: 'completed',
    audit: [
      { action: 'clock-in', timestamp: '2026-12-01T09:00:00', by: 'system' },
      { action: 'break-start', timestamp: '2026-12-01T12:00:00', by: 'system' },
      { action: 'break-end', timestamp: '2026-12-01T12:30:00', by: 'system' },
      { action: 'clock-out', timestamp: '2026-12-01T17:00:00', by: 'system' },
    ],
  },
  {
    id: 102,
    employeeId: 1,
    date: '2026-12-02',
    clockIn: '2026-12-02T08:45:00',
    clockOut: '2026-12-02T16:45:00',
    breakStart: '2026-12-02T12:15:00',
    breakEnd: '2026-12-02T12:45:00',
    breakDuration: 30,
    totalHours: 7.5,
    status: 'completed',
    audit: [
      { action: 'clock-in', timestamp: '2026-12-02T08:45:00', by: 'system' },
      { action: 'break-start', timestamp: '2026-12-02T12:15:00', by: 'system' },
      { action: 'break-end', timestamp: '2026-12-02T12:45:00', by: 'system' },
      { action: 'clock-out', timestamp: '2026-12-02T16:45:00', by: 'system' },
    ],
  },
  {
    id: 103,
    employeeId: 2,
    date: '2026-12-01',
    clockIn: '2026-12-01T09:30:00',
    clockOut: '2026-12-01T17:30:00',
    breakStart: '2026-12-01T13:00:00',
    breakEnd: '2026-12-01T13:30:00',
    breakDuration: 30,
    totalHours: 7.5,
    status: 'completed',
    audit: [
      { action: 'clock-in', timestamp: '2026-12-01T09:30:00', by: 'system' },
      { action: 'break-start', timestamp: '2026-12-01T13:00:00', by: 'system' },
      { action: 'break-end', timestamp: '2026-12-01T13:30:00', by: 'system' },
      { action: 'clock-out', timestamp: '2026-12-01T17:30:00', by: 'system' },
    ],
  },
];

let nextShiftId = shifts.length > 0 ? Math.max(...shifts.map((s) => s.id)) + 1 : 1;
let nextEmployeeId = employees.length > 0 ? Math.max(...employees.map((e) => e.id)) + 1 : 1;

// ---------------------------------------------------------------------------
// Helper functions
// ---------------------------------------------------------------------------

/** Find employee by id */
const findEmployeeById = function(id) {
  return employees.find((e) => e.id === id);
};

/** Find employee by username */
const findEmployeeByUsername = function(username) {
  return employees.find((e) => e.username === username);
};

/** Find the active (in-progress) shift for an employee, if any */
const findActiveShift = function(employeeId) {
  return shifts.find((s) => s.employeeId === employeeId && s.status === 'active');
};

/** Find shifts for an employee, newest first */
const findShiftsByEmployee = function(employeeId) {
  return shifts
    .filter((s) => s.employeeId === employeeId)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
};

/** Find all shifts, newest first */
const findAllShifts = function() {
  return shifts.slice().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
};

/** ISO timestamp string for "now" in local time */
const nowISO = function() {
  return new Date().toISOString();
};

/** 'YYYY-MM-DD' for "now" (local date) */
const todayDate = function() {
  return new Date().toISOString().split('T')[0];
};

/**
 * Compute total worked hours (excluding breaks) and break duration in minutes
 * from clockIn / clockOut / breakStart / breakEnd ISO strings.
 */
const computeShiftTotals = function(shift) {
  let breakDuration = 0;
  let totalHours = 0;

  if (shift.clockIn && shift.clockOut) {
    const inMs = new Date(shift.clockIn).getTime();
    const outMs = new Date(shift.clockOut).getTime();
    let workedMs = Math.max(0, outMs - inMs);

    if (shift.breakStart && shift.breakEnd) {
      const bsMs = new Date(shift.breakStart).getTime();
      const beMs = new Date(shift.breakEnd).getTime();
      const breakMs = Math.max(0, beMs - bsMs);
      breakDuration = Math.round(breakMs / (1000 * 60));
      workedMs = Math.max(0, workedMs - breakMs);
    }

    totalHours = Math.round((workedMs / (1000 * 60 * 60)) * 100) / 100;
  }

  return { breakDuration, totalHours };
};

/** Format an ISO timestamp to a readable 'h:mm AM/PM on MMM D' string */
const formatTimestamp = function(iso) {
  if (!iso) return '-';
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

/** Format a date 'YYYY-MM-DD' to 'ddd, MMM D' */
const formatDateLabel = function(dateStr) {
  if (!dateStr) return '-';
  return new Date(dateStr + 'T00:00:00').toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
};

/** Push an audit record onto a shift */
const addAudit = function(shift, action, by) {
  shift.audit = shift.audit || [];
  shift.audit.push({ action, timestamp: nowISO(), by });
};

// ---------------------------------------------------------------------------
// Authentication middleware
// ---------------------------------------------------------------------------

const isAuthenticated = function(req, res, next) {
  if (req.session.user) return next();
  req.session.returnTo = req.originalUrl;
  res.redirect('/login');
};

const isEmployee = function(req, res, next) {
  if (req.session.user && req.session.user.role === 'employee') return next();
  res.redirect('/login');
};

const isAdmin = function(req, res, next) {
  if (req.session.user && req.session.user.role === 'admin') return next();
  res.redirect('/login');
};

// Make current user available to all views
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.formatTimestamp = formatTimestamp;
  res.locals.formatDateLabel = formatDateLabel;
  next();
});

// ---------------------------------------------------------------------------
// Routes - Authentication
// ---------------------------------------------------------------------------

// Login page
app.get('/login', (req, res) => {
  if (req.session.user) {
    return res.redirect(req.session.user.role === 'admin' ? '/admin/dashboard' : '/dashboard');
  }
  res.render('login', { error: null });
});

// Login handler
app.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  const employee = findEmployeeByUsername(username);

  if (!employee || employee.password !== password) {
    return res.render('login', { error: 'Invalid username or password.' });
  }

  req.session.user = {
    id: employee.id,
    username: employee.username,
    name: employee.name,
    email: employee.email,
    role: employee.role,
  };

  const returnTo = req.session.returnTo;
  delete req.session.returnTo;

  const redirectUrl =
    returnTo && returnTo !== '/login'
      ? returnTo
      : employee.role === 'admin'
        ? '/admin/dashboard'
        : '/dashboard';

  res.redirect(redirectUrl);
});

// Logout handler
app.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
});

// ---------------------------------------------------------------------------
// Routes - Employee Portal
// ---------------------------------------------------------------------------

// Employee dashboard: current shift status + totals
app.get('/dashboard', isAuthenticated, isEmployee, (req, res) => {
  const employeeShifts = findShiftsByEmployee(res.locals.user.id);
  const activeShift = findActiveShift(res.locals.user.id);

  // Totals across all completed shifts
  const completed = employeeShifts.filter((s) => s.status === 'completed');
  const totalHours = completed.reduce((sum, s) => sum + (s.totalHours || 0), 0);
  const totalBreakMinutes = completed.reduce((sum, s) => sum + (s.breakDuration || 0), 0);

  res.render('employee-dashboard', {
    activeShift,
    shifts: employeeShifts.slice(0, 5),
    totalHours,
    totalBreakMinutes,
  });
});

// Clock in
app.post('/clock-in', isAuthenticated, isEmployee, (req, res) => {
  const employeeId = res.locals.user.id;
  const date = todayDate();

  // Prevent double clock-in for today while a shift is active
  const existingActive = findActiveShift(employeeId);
  if (existingActive) {
    return res.redirect('/dashboard');
  }

  // Prevent duplicate shift for today if one already exists (completed or not)
  const todayShift = shifts.find((s) => s.employeeId === employeeId && s.date === date);
  if (todayShift) {
    return res.redirect('/dashboard');
  }

  const newShift = {
    id: nextShiftId++,
    employeeId,
    date,
    clockIn: nowISO(),
    clockOut: null,
    breakStart: null,
    breakEnd: null,
    breakDuration: 0,
    totalHours: 0,
    status: 'active',
    audit: [{ action: 'clock-in', timestamp: nowISO(), by: 'system' }],
  };

  shifts.push(newShift);
  res.redirect('/dashboard');
});

// Start break
app.post('/break-start', isAuthenticated, isEmployee, (req, res) => {
  const shift = findActiveShift(res.locals.user.id);
  if (!shift || shift.breakStart) {
    return res.redirect('/dashboard');
  }

  shift.breakStart = nowISO();
  addAudit(shift, 'break-start', 'system');
  res.redirect('/dashboard');
});

// End break
app.post('/break-end', isAuthenticated, isEmployee, (req, res) => {
  const shift = findActiveShift(res.locals.user.id);
  if (!shift || !shift.breakStart || shift.breakEnd) {
    return res.redirect('/dashboard');
  }

  shift.breakEnd = nowISO();
  const totals = computeShiftTotals(shift);
  shift.breakDuration = totals.breakDuration;
  addAudit(shift, 'break-end', 'system');
  res.redirect('/dashboard');
});

// Clock out
app.post('/clock-out', isAuthenticated, isEmployee, (req, res) => {
  const shift = findActiveShift(res.locals.user.id);
  if (!shift || shift.clockOut) {
    return res.redirect('/dashboard');
  }

  shift.clockOut = nowISO();
  const totals = computeShiftTotals(shift);
  shift.breakDuration = totals.breakDuration;
  shift.totalHours = totals.totalHours;
  shift.status = 'completed';
  addAudit(shift, 'clock-out', 'system');
  res.redirect('/dashboard');
});

// Employee timesheet history
app.get('/timesheet', isAuthenticated, isEmployee, (req, res) => {
  const period = req.query.period || 'weekly'; // 'weekly' | 'all'
  let employeeShifts = findShiftsByEmployee(res.locals.user.id);

  if (period === 'weekly') {
    const today = new Date();
    const weekAgo = new Date(today);
    weekAgo.setDate(today.getDate() - 6);
    const weekAgoStr = weekAgo.toISOString().split('T')[0];
    const todayStr = today.toISOString().split('T')[0];
    employeeShifts = employeeShifts.filter(
      (s) => s.date >= weekAgoStr && s.date <= todayStr
    );
  }

  const totalHours = employeeShifts
    .filter((s) => s.status === 'completed')
    .reduce((sum, s) => sum + (s.totalHours || 0), 0);

  res.render('employee-timesheet', { shifts: employeeShifts, period, totalHours });
});

// ---------------------------------------------------------------------------
// Routes - Administrator Portal
// ---------------------------------------------------------------------------

// Admin dashboard: real-time monitoring of all employees
app.get('/admin/dashboard', isAuthenticated, isAdmin, (req, res) => {
  const allShifts = findAllShifts();

  // Build per-employee summary
  const employeeSummaries = employees.map((emp) => {
    const empShifts = allShifts.filter((s) => s.employeeId === emp.id);
    const active = empShifts.find((s) => s.status === 'active');
    const completed = empShifts.filter((s) => s.status === 'completed');
    const totalHours = completed.reduce((sum, s) => sum + (s.totalHours || 0), 0);
    return {
      ...emp,
      activeShift: active || null,
      totalHours,
      shiftCount: completed.length,
    };
  });

  res.render('admin-dashboard', { employees: employeeSummaries });
});

// Admin: manage employees (list + add form)
app.get('/admin/employees', isAuthenticated, isAdmin, (req, res) => {
  res.render('admin-employees', { employees, shifts, error: null, success: null });
});

// Admin: add employee
app.post('/admin/employees', isAuthenticated, isAdmin, (req, res) => {
  const { username, password, name, email, role } = req.body || {};

  if (!username || !password || !name) {
    return res.render('admin-employees', {
      employees,
      shifts,
      error: 'Username, password, and name are required.',
      success: null,
    });
  }

  if (findEmployeeByUsername(username)) {
    return res.render('admin-employees', {
      employees,
      shifts,
      error: 'Username already exists.',
      success: null,
    });
  }

  const newEmployee = {
    id: nextEmployeeId++,
    username,
    password,
    name,
    email: email || '',
    role: role || 'employee',
  };
  employees.push(newEmployee);

  res.render('admin-employees', {
    employees,
    shifts,
    error: null,
    success: `Employee "${name}" added successfully.`,
  });
});

// Admin: view all time entries / records
app.get('/admin/records', isAuthenticated, isAdmin, (req, res) => {
  const allShifts = findAllShifts().map((s) => {
    const emp = findEmployeeById(s.employeeId);
    return { ...s, employeeName: emp ? emp.name : 'Unknown' };
  });
  res.render('admin-records', { shifts: allShifts });
});

// Admin: correct a time entry (audit history)
app.get('/admin/records/:id/edit', isAuthenticated, isAdmin, (req, res) => {
  const shift = shifts.find((s) => s.id === parseInt(req.params.id, 10));
  if (!shift) return res.redirect('/admin/records');
  const emp = findEmployeeById(shift.employeeId);
  res.render('admin-edit-record', { shift, employee: emp, error: null });
});

app.post('/admin/records/:id/edit', isAuthenticated, isAdmin, (req, res) => {
  const shift = shifts.find((s) => s.id === parseInt(req.params.id, 10));
  if (!shift) return res.redirect('/admin/records');

  const { clockIn, clockOut, breakStart, breakEnd } = req.body || {};

  shift.clockIn = clockIn || null;
  shift.clockOut = clockOut || null;
  shift.breakStart = breakStart || null;
  shift.breakEnd = breakEnd || null;

  if (shift.clockIn && shift.clockOut) {
    const totals = computeShiftTotals(shift);
    shift.breakDuration = totals.breakDuration;
    shift.totalHours = totals.totalHours;
    shift.status = 'completed';
  } else {
    shift.status = 'active';
  }

  addAudit(shift, 'corrected-by-admin', 'admin');
  res.redirect('/admin/records');
});

// Admin: timesheet reports + export
app.get('/admin/timesheet', isAuthenticated, isAdmin, (req, res) => {
  const period = req.query.period || 'weekly'; // 'weekly' | 'all'
  const exportFormat = req.query.export; // 'csv' | undefined

  let allShifts = findAllShifts();

  if (period === 'weekly') {
    const today = new Date();
    const weekAgo = new Date(today);
    weekAgo.setDate(today.getDate() - 6);
    const weekAgoStr = weekAgo.toISOString().split('T')[0];
    const todayStr = today.toISOString().split('T')[0];
    allShifts = allShifts.filter(
      (s) => s.date >= weekAgoStr && s.date <= todayStr
    );
  }

  const report = allShifts.map((s) => {
    const emp = findEmployeeById(s.employeeId);
    return {
      employeeName: emp ? emp.name : 'Unknown',
      employeeUsername: emp ? emp.username : '',
      date: s.date,
      clockIn: s.clockIn ? formatTimestamp(s.clockIn) : '-',
      clockOut: s.clockOut ? formatTimestamp(s.clockOut) : '-',
      breakDuration: s.breakDuration || 0,
      totalHours: s.totalHours || 0,
      status: s.status,
    };
  });

  const grandTotalHours = report.reduce((sum, r) => sum + r.totalHours, 0);

  // CSV export
  if (exportFormat === 'csv') {
    const header =
      'Employee,Username,Date,Clock In,Clock Out,Break (min),Total Hours,Status';
    const rows = report
      .map(
        (r) =>
          `"${r.employeeName}","${r.employeeUsername}","${r.date}","${r.clockIn}","${r.clockOut}","${r.breakDuration}","${r.totalHours}","${r.status}"`
      )
      .join('\n');
    const csv = header + '\n' + rows;

    res.setHeader('Content-Disposition', 'attachment; filename="timesheet-report.csv"');
    res.setHeader('Content-Type', 'text/csv');
    return res.send(csv);
  }

  res.render('admin-timesheet', {
    shifts: report,
    period,
    grandTotalHours,
  });
});

// ---------------------------------------------------------------------------
// Root redirect
// ---------------------------------------------------------------------------

app.get('/', (req, res) => {
  if (req.session.user) {
    return res.redirect(req.session.user.role === 'admin' ? '/admin/dashboard' : '/dashboard');
  }
  res.redirect('/login');
});

// ---------------------------------------------------------------------------
// Start server
// ---------------------------------------------------------------------------

app.listen(PORT, () => {
  console.log(`Attendance Tracker running at http://localhost:${PORT}`);
});

module.exports = app;
