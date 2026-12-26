# Attendance Tracker

A secure, mobile-responsive web application for Minnesota Community First Services and Supports (CFSS) agencies to manage employee attendance, track work hours, and generate timesheet reports.

## Overview

This application allows employees to clock in/out, record breaks, and view their timesheet history. Administrators can monitor real-time attendance, manage employees, review time records with audit history, and export timesheet reports.

## Technology Stack

- **Backend**: Node.js, Express.js
- **View Engine**: EJS (Embedded JavaScript)
- **Session Management**: express-session
- **Frontend**: HTML5, CSS3, JavaScript
- **Data Storage**: In-memory (dummy data stored in objects/arrays)
- **Icons**: Font Awesome 6.4.0

## Features

### Employee Portal
- ✅ Secure login and logout
- ✅ Clock in to start a shift
- ✅ Start and end breaks
- ✅ Clock out to end a shift
- ✅ View current shift status (real-time)
- ✅ View total working hours and break duration
- ✅ View daily and weekly timesheet history

### Administrator Portal
- ✅ Add and manage employees
- ✅ Monitor employee attendance in real-time
- ✅ View clock-in, clock-out, and break records
- ✅ Review and correct time entries with audit history
- ✅ Track total working hours per employee
- ✅ Generate and export timesheet reports (CSV)

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm (Node Package Manager)

### Steps

1. Clone or navigate to the project directory:
```bash
cd attendance-tracker
```

2. Install dependencies:
```bash
npm install
```

3. Start the application:
```bash
node app.js
```

4. Open your browser and navigate to:
```
http://localhost:3000
```

## Demo Accounts

The application comes with pre-populated demo accounts:

### Employee Accounts
- **Username**: `jdoe` / **Password**: `password123`  
  Employee: John Doe

- **Username**: `asmith` / **Password**: `password123`  
  Employee: Alice Smith

### Administrator Account
- **Username**: `admin` / **Password**: `admin123`  
  Administrator

## Usage Guide

### For Employees

1. **Login**: Use your employee credentials to sign in
2. **Clock In**: Click the "Clock In" button to start your shift
3. **Take Breaks**: Click "Start Break" when beginning a break, and "End Break" when returning to work
4. **Clock Out**: Click "Clock Out" to end your shift
5. **View Timesheet**: Navigate to "Timesheet" to view your work history (last 7 days or all history)

### For Administrators

1. **Login**: Use admin credentials to access the administrator portal
2. **Dashboard**: View real-time attendance status of all employees
3. **Manage Employees**: Add new employees with username, password, name, email, and role
4. **Time Records**: View all time entries, with the ability to correct entries (maintains audit history)
5. **Timesheet Reports**: Generate reports for weekly or all-time periods, export to CSV

## Project Structure

```
attendance-tracker/
├── app.js                      # Main application server
├── package.json                # Project dependencies
├── views/                      # EJS templates
│   ├── partials/              # Reusable components
│   │   ├── head.ejs           # HTML head section
│   │   ├── header.ejs         # Site header/navigation
│   │   └── footer.ejs         # Site footer
│   ├── login.ejs              # Login page
│   ├── employee-dashboard.ejs # Employee dashboard
│   ├── employee-timesheet.ejs # Employee timesheet history
│   ├── admin-dashboard.ejs    # Admin dashboard
│   ├── admin-employees.ejs    # Employee management
│   ├── admin-records.ejs      # Time records view
│   ├── admin-edit-record.ejs  # Edit time entry with audit
│   └── admin-timesheet.ejs    # Timesheet reports & export
└── public/                    # Static assets
    └── css/
        └── style.css          # Application styles
```

## Data Model

### Employees
```javascript
{
  id: Number,           // Unique employee ID
  username: String,     // Login username
  password: String,     // Plain-text password (demo only)
  name: String,         // Full name
  email: String,        // Email address
  role: String          // 'employee' or 'admin'
}
```

### Shifts (Time Entries)
```javascript
{
  id: Number,           // Unique shift ID
  employeeId: Number,   // References employee ID
  date: String,         // 'YYYY-MM-DD' format
  clockIn: String,      // ISO timestamp
  clockOut: String,     // ISO timestamp or null
  breakStart: String,   // ISO timestamp or null
  breakEnd: String,     // ISO timestamp or null
  breakDuration: Number,// Total break time in minutes
  totalHours: Number,   // Total worked hours (excluding breaks)
  status: String,       // 'active' or 'completed'
  audit: Array          // Audit trail entries
}
```

### Audit Trail Entry
```javascript
{
  action: String,       // e.g., 'clock-in', 'break-start', 'corrected-by-admin'
  timestamp: String,    // ISO timestamp
  by: String            // 'system' or 'admin'
}
```

## Security Features

- Session-based authentication with HttpOnly cookies
- Role-based access control (Employee vs Admin)
- Protected routes with authentication middleware
- Audit history for all time entry modifications
- Session timeout (8 hours)

## Mobile Responsive

The application is fully responsive and works seamlessly on:
- Desktop computers
- Tablets
- Mobile phones

## API Endpoints

### Authentication
- `GET /login` - Login page
- `POST /login` - Authenticate user
- `GET /logout` - Logout and destroy session

### Employee Routes (requires authentication)
- `GET /dashboard` - Employee dashboard
- `POST /clock-in` - Start a shift
- `POST /break-start` - Start a break
- `POST /break-end` - End a break
- `POST /clock-out` - End a shift
- `GET /timesheet?period=weekly|all` - View timesheet history

### Admin Routes (requires admin role)
- `GET /admin/dashboard` - Admin dashboard
- `GET /admin/employees` - Employee management page
- `POST /admin/employees` - Add new employee
- `GET /admin/records` - View all time records
- `GET /admin/records/:id/edit` - Edit time entry form
- `POST /admin/records/:id/edit` - Save corrected time entry
- `GET /admin/timesheet?period=weekly|all&export=csv` - Timesheet reports

## Configuration

### Port
The application runs on port 3000 by default. To change the port, set the `PORT` environment variable:
```bash
PORT=8080 node app.js
```

### Session Secret
For production use, change the session secret in `app.js`:
```javascript
secret: 'your-secure-random-secret-here'
```

## Notes for Production

This is a demonstration application. For production deployment:

1. **Password Security**: Replace plain-text passwords with bcrypt hashing
2. **Database**: Replace in-memory storage with a persistent database (PostgreSQL, MongoDB, etc.)
3. **Environment Variables**: Use environment variables for sensitive configuration
4. **HTTPS**: Enable SSL/TLS and set `cookie.secure: true` in session config
5. **Input Validation**: Add comprehensive server-side validation
6. **Error Handling**: Implement robust error handling and logging
7. **Rate Limiting**: Add rate limiting to prevent brute-force attacks
8. **CSRF Protection**: Implement CSRF tokens for forms
9. **Backup**: Implement regular database backups
10. **Monitoring**: Add application monitoring and alerting

## Browser Compatibility

Tested and compatible with:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
