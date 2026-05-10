let db = {
    users: [
        { id: 1, username: "admin", password: btoa("admin123"), role: "Admin", name: "Super Admin", email: "admin@college.edu", isActive: true, createdAt: new Date() },
        { id: 2, username: "hod_cse", password: btoa("hod123"), role: "HOD", name: "Dr. Amit Sharma", dept: "CSE", email: "hod.cse@college.edu", isActive: true, createdAt: new Date() },
        { id: 3, username: "faculty_rahul", password: btoa("faculty123"), role: "Faculty", name: "Prof. Rahul Mehta", dept: "CSE", assignedSubjects: ["CS101", "CS201"], isActive: true, createdAt: new Date() },
        { id: 4, username: "student_101", password: btoa("stud123"), role: "Student", name: "Amit Kumar", rollNo: "2021CS101", branch: "CSE", semester: 3, section: "A", isActive: true, createdAt: new Date() }
    ],
    
    academicConfig: {
        branches: ["CSE", "ECE", "MECH", "CIVIL"],
        semesters: [1, 2, 3, 4, 5, 6, 7, 8],
        sections: ["A", "B", "C", "D"],
        subjects: {
            "CSE": {
                3: [
                    { code: "CS101", name: "Data Structures", credits: 4, questionPattern: [10, 10, 5] },
                    { code: "CS201", name: "Algorithms", credits: 4, questionPattern: [10, 10, 5] }
                ]
            }
        },
        markLimits: { midExamMax: 25, assignmentMax: 5, totalInternal: 30 }
    },
    
    students: [
        { id: 1, rollNo: "2021CS101", name: "Amit Kumar", course: "B.Tech", branch: "CSE", semester: 3, section: "A", email: "amit@student.edu", phone: "9999999901" },
        { id: 2, rollNo: "2021CS102", name: "Priya Singh", course: "B.Tech", branch: "CSE", semester: 3, section: "A", email: "priya@student.edu", phone: "9999999902" },
        { id: 3, rollNo: "2021CS103", name: "Rohit Mehta", course: "B.Tech", branch: "CSE", semester: 3, section: "A", email: "rohit@student.edu", phone: "9999999903" }
    ],
    
    marks: [],
    
    auditLogs: []
};
function loadData() {
    const saved = localStorage.getItem("midmarks_db");
    if (saved) {
        db = JSON.parse(saved);
    }
}

function saveData() {
    localStorage.setItem("midmarks_db", JSON.stringify(db));
}

loadData();
function encryptPassword(password) {
    return btoa(password);
}

function decryptPassword(encrypted) {
    return atob(encrypted);
}

function calculateInternalMarks(mid1, mid2, assignment) {
    const mids = [mid1 || 0, mid2 || 0].sort((a, b) => b - a);
    const weighted = (mids[0] * 0.8) + (mids[1] * 0.2);
    const total = weighted + (assignment || 0);
    return Math.min(Math.round(total), db.academicConfig.markLimits.totalInternal);
}

function addAuditLog(user, action, details) {
    db.auditLogs.push({
        id: Date.now(),
        user: user.username,
        role: user.role,
        action,
        details,
        timestamp: new Date()
    });
    saveData();
}

function showMessage(message, type) {
    const mainContent = document.querySelector('.main-content');
    if (!mainContent) return;
    
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i> ${message}`;
    mainContent.insertBefore(alertDiv, mainContent.firstChild);
    
    setTimeout(() => alertDiv.remove(), 3000);
}
function renderLogin() {
    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="login-container">
            <div class="login-card">
                <div class="login-header">
                    <div class="login-icon">
                        <i class="fas fa-graduation-cap"></i>
                    </div>
                    <h1>Mid Marks Management System</h1>
                    <p>Academic Internal Assessment Portal</p>
                </div>
                <div class="login-body">
                    <form id="loginForm">
                        <div class="form-group">
                            <label>Select Role</label>
                            <select id="role" required>
                                <option value="">-- Select Role --</option>
                                <option value="Admin">👑 Admin</option>
                                <option value="HOD">👨‍🏫 HOD</option>
                                <option value="Faculty">👨‍🎓 Faculty</option>
                                <option value="Student">📚 Student</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Username</label>
                            <input type="text" id="username" placeholder="Enter username" required>
                        </div>
                        <div class="form-group">
                            <label>Password</label>
                            <div class="password-wrapper">
                                <input type="password" id="password" placeholder="Enter password" required>
                                <span class="password-toggle" onclick="togglePassword()">
                                    <i class="fas fa-eye"></i>
                                </span>
                            </div>
                        </div>
                        <button type="submit" class="login-btn">Login to Dashboard</button>
                    </form>
                    <div class="demo-credentials">
                        <p><i class="fas fa-key"></i> Demo Credentials:</p>
                        <div class="demo-grid">
                            <div class="demo-item" onclick="autoFill('Admin', 'admin', 'admin123')">👑 Admin: admin/admin123</div>
                            <div class="demo-item" onclick="autoFill('HOD', 'hod_cse', 'hod123')">👨‍🏫 HOD: hod_cse/hod123</div>
                            <div class="demo-item" onclick="autoFill('Faculty', 'faculty_rahul', 'faculty123')">👨‍🎓 Faculty: faculty_rahul/faculty123</div>
                            <div class="demo-item" onclick="autoFill('Student', 'student_101', 'stud123')">📚 Student: student_101/stud123</div>
                        </div>
                    </div>
                    <div id="errorMessage" class="error-message"></div>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
}

function togglePassword() {
    const passwordInput = document.getElementById('password');
    const toggleIcon = document.querySelector('.password-toggle i');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleIcon.classList.remove('fa-eye');
        toggleIcon.classList.add('fa-eye-slash');
    } else {
        passwordInput.type = 'password';
        toggleIcon.classList.remove('fa-eye-slash');
        toggleIcon.classList.add('fa-eye');
    }
}

function autoFill(role, username, password) {
    document.getElementById('role').value = role;
    document.getElementById('username').value = username;
    document.getElementById('password').value = password;
}

function handleLogin(e) {
    e.preventDefault();
    
    const role = document.getElementById('role').value;
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('errorMessage');
    
    if (!role || !username || !password) {
        errorDiv.style.display = 'block';
        errorDiv.innerHTML = 'Please fill in all fields';
        return;
    }
    
    const user = db.users.find(u => u.username === username && u.role === role && u.isActive);
    
    if (user && decryptPassword(user.password) === password) {
        addAuditLog(user, 'Login', 'User logged in successfully');
        renderDashboard(user);
    } else {
        errorDiv.style.display = 'block';
        errorDiv.innerHTML = 'Invalid credentials or account inactive';
    }
}

// ==================== DASHBOARD RENDER ====================
function renderDashboard(user) {
    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="dashboard-container">
            <div class="header">
                <div class="logo">
                    <h2>📚 MidMark Pro</h2>
                </div>
                <div class="user-info">
                    <span><i class="fas fa-user"></i> ${user.name}</span>
                    <span class="role-badge">${user.role}</span>
                    <button class="logout-btn" onclick="logout()">Logout</button>
                </div>
            </div>
            <div class="dashboard-layout">
                <div class="sidebar" id="sidebar"></div>
                <div class="main-content" id="mainContent"></div>
            </div>
        </div>
    `;
    
    renderSidebar(user);
    renderDashboardContent(user, 'Dashboard');
}

function renderSidebar(user) {
    const sidebar = document.getElementById('sidebar');
    let menuItems = [];
    
    if (user.role === 'Admin') {
        menuItems = [
            { name: 'Dashboard', icon: 'fa-home', view: 'Dashboard' },
            { name: 'Manage Users', icon: 'fa-users', view: 'ManageUsers' },
            { name: 'Manage Students', icon: 'fa-user-graduate', view: 'ManageStudents' },
            { name: 'Academic Settings', icon: 'fa-gear', view: 'AcademicSettings' },
            { name: 'Mark Limits', icon: 'fa-chart-line', view: 'MarkLimits' },
            { name: 'System Reports', icon: 'fa-chart-bar', view: 'SystemReports' },
            { name: 'Audit Logs', icon: 'fa-history', view: 'AuditLogs' }
        ];
    } else if (user.role === 'HOD') {
        menuItems = [
            { name: 'Dashboard', icon: 'fa-home', view: 'Dashboard' },
            { name: 'Pending Approvals', icon: 'fa-clock', view: 'PendingApprovals' },
            { name: 'Department Reports', icon: 'fa-chart-simple', view: 'DepartmentReports' },
            { name: 'Lock Marks', icon: 'fa-lock', view: 'LockMarks' }
        ];
    } else if (user.role === 'Faculty') {
        menuItems = [
            { name: 'Dashboard', icon: 'fa-home', view: 'Dashboard' },
            { name: 'Enter Marks', icon: 'fa-pen', view: 'EnterMarks' },
            { name: 'My Submissions', icon: 'fa-folder-open', view: 'Submissions' },
            { name: 'Class Reports', icon: 'fa-chart-line', view: 'ClassReports' }
        ];
    } else if (user.role === 'Student') {
        menuItems = [
            { name: 'Dashboard', icon: 'fa-home', view: 'Dashboard' },
            { name: 'View Marks', icon: 'fa-eye', view: 'ViewMarks' },
            { name: 'Download Report', icon: 'fa-download', view: 'DownloadReport' }
        ];
    }
    
    sidebar.innerHTML = `
        <ul>
            ${menuItems.map(item => `
                <li onclick="renderDashboardContent(currentUser, '${item.view}')">
                    <i class="fas ${item.icon}"></i>
                    <span>${item.name}</span>
                </li>
            `).join('')}
        </ul>
    `;
}

// ==================== ADMIN FUNCTIONS ====================
function renderManageUsers() {
    const container = document.getElementById('mainContent');
    const hods = db.users.filter(u => u.role === 'HOD');
    const faculties = db.users.filter(u => u.role === 'Faculty');
    const students = db.users.filter(u => u.role === 'Student');
    
    container.innerHTML = `
        <h2><i class="fas fa-users"></i> Manage Users</h2>
        <button class="btn btn-primary" onclick="showAddUserModal()" style="margin-bottom: 20px;">
            <i class="fas fa-plus"></i> Add New User
        </button>
        
        <h3>HODs</h3>
        ${renderUserTable(hods)}
        
        <h3 style="margin-top: 30px;">Faculty</h3>
        ${renderUserTable(faculties)}
        
        <h3 style="margin-top: 30px;">Students</h3>
        ${renderUserTable(students)}
    `;
}

function renderUserTable(users) {
    if (users.length === 0) return '<p>No users found</p>';
    
    return `
        <div class="table-container">
            <table>
                <thead>
                    <tr><th>Name</th><th>Username</th><th>Email</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody>
                    ${users.map(user => `
                        <tr>
                            <td>${user.name}</td>
                            <td>${user.username}</td>
                            <td>${user.email || 'N/A'}</td>
                            <td>${user.isActive ? '✅ Active' : '❌ Inactive'}</td>
                            <td>
                                <button class="btn btn-sm btn-primary" onclick="editUser(${user.id})">Edit</button>
                                <button class="btn btn-sm btn-danger" onclick="deleteUser(${user.id})">Delete</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function showAddUserModal() {
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.style.display = 'flex';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>Add New User</h3>
                <span class="close-modal" onclick="this.closest('.modal').remove()">&times;</span>
            </div>
            <form id="addUserForm">
                <div class="form-group">
                    <label>Role</label>
                    <select id="userRole" required>
                        <option value="HOD">HOD</option>
                        <option value="Faculty">Faculty</option>
                        <option value="Student">Student</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Name</label>
                    <input type="text" id="userName" required>
                </div>
                <div class="form-group">
                    <label>Username</label>
                    <input type="text" id="userUsername" required>
                </div>
                <div class="form-group">
                    <label>Password</label>
                    <input type="password" id="userPassword" required>
                </div>
                <div class="form-group">
                    <label>Email</label>
                    <input type="email" id="userEmail">
                </div>
                <div id="dynamicFields"></div>
                <button type="submit" class="btn btn-primary">Create User</button>
            </form>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    document.getElementById('userRole').addEventListener('change', function() {
        const dynamicFields = document.getElementById('dynamicFields');
        if (this.value === 'Student') {
            dynamicFields.innerHTML = `
                <div class="form-group">
                    <label>Roll No</label>
                    <input type="text" id="studentRollNo" required>
                </div>
                <div class="form-group">
                    <label>Branch</label>
                    <input type="text" id="studentBranch" required>
                </div>
                <div class="form-group">
                    <label>Semester</label>
                    <input type="number" id="studentSemester" required>
                </div>
                <div class="form-group">
                    <label>Section</label>
                    <input type="text" id="studentSection" required>
                </div>
            `;
        } else if (this.value === 'HOD') {
            dynamicFields.innerHTML = `
                <div class="form-group">
                    <label>Department</label>
                    <input type="text" id="hodDept" required>
                </div>
            `;
        } else if (this.value === 'Faculty') {
            dynamicFields.innerHTML = `
                <div class="form-group">
                    <label>Department</label>
                    <input type="text" id="facultyDept" required>
                </div>
                <div class="form-group">
                    <label>Assigned Subjects (comma separated)</label>
                    <input type="text" id="facultySubjects" placeholder="e.g., CS101,CS201">
                </div>
            `;
        }
    });
    
    document.getElementById('addUserForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const role = document.getElementById('userRole').value;
        const newUser = {
            id: Date.now(),
            username: document.getElementById('userUsername').value,
            password: encryptPassword(document.getElementById('userPassword').value),
            role: role,
            name: document.getElementById('userName').value,
            email: document.getElementById('userEmail').value,
            isActive: true,
            createdAt: new Date()
        };
        
        if (role === 'HOD') {
            newUser.dept = document.getElementById('hodDept').value;
        } else if (role === 'Faculty') {
            newUser.dept = document.getElementById('facultyDept').value;
            newUser.assignedSubjects = document.getElementById('facultySubjects').value.split(',').map(s => s.trim());
        } else if (role === 'Student') {
            newUser.rollNo = document.getElementById('studentRollNo').value;
            newUser.branch = document.getElementById('studentBranch').value;
            newUser.semester = parseInt(document.getElementById('studentSemester').value);
            newUser.section = document.getElementById('studentSection').value;
            
            db.students.push({
                id: Date.now(),
                rollNo: newUser.rollNo,
                name: newUser.name,
                course: 'B.Tech',
                branch: newUser.branch,
                semester: newUser.semester,
                section: newUser.section,
                email: newUser.email
            });
        }
        
        db.users.push(newUser);
        addAuditLog(currentUser, 'Create User', `Created ${role}: ${newUser.name}`);
        saveData();
        modal.remove();
        renderDashboardContent(currentUser, 'ManageUsers');
        showMessage(`${role} created successfully!`, 'success');
    });
}

// ==================== FACULTY MARKS ENTRY ====================
function renderEnterMarks() {
    const container = document.getElementById('mainContent');
    container.innerHTML = `
        <h2><i class="fas fa-pen"></i> Enter Marks</h2>
        <div class="form-card">
            <div class="form-row">
                <div class="form-group">
                    <label>Select Branch</label>
                    <select id="branchSelect">
                        <option value="">Select Branch</option>
                        ${db.academicConfig.branches.map(b => `<option value="${b}">${b}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label>Select Semester</label>
                    <select id="semesterSelect">
                        <option value="">Select Semester</option>
                        ${db.academicConfig.semesters.map(s => `<option value="${s}">Semester ${s}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label>Select Section</label>
                    <select id="sectionSelect">
                        <option value="">Select Section</option>
                        ${db.academicConfig.sections.map(s => `<option value="${s}">Section ${s}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label>Select Subject</label>
                    <select id="subjectSelect">
                        <option value="">Select Subject</option>
                    </select>
                </div>
            </div>
            <button class="btn btn-primary" onclick="loadStudentsForMarks()">Load Students</button>
        </div>
        <div id="marksEntryTable"></div>
        <div id="submitSection" style="display: none; margin-top: 20px;">
            <button class="btn btn-success" onclick="submitMarksToHOD()">Submit to HOD for Approval</button>
        </div>
    `;
    
    document.getElementById('branchSelect').addEventListener('change', updateSubjects);
    document.getElementById('semesterSelect').addEventListener('change', updateSubjects);
}

function updateSubjects() {
    const branch = document.getElementById('branchSelect').value;
    const semester = document.getElementById('semesterSelect').value;
    const subjectSelect = document.getElementById('subjectSelect');
    
    if (branch && semester && db.academicConfig.subjects[branch] && db.academicConfig.subjects[branch][semester]) {
        subjectSelect.innerHTML = '<option value="">Select Subject</option>' +
            db.academicConfig.subjects[branch][semester].map(s => 
                `<option value="${s.code}">${s.code} - ${s.name}</option>`
            ).join('');
    }
}

function loadStudentsForMarks() {
    const branch = document.getElementById('branchSelect').value;
    const semester = document.getElementById('semesterSelect').value;
    const section = document.getElementById('sectionSelect').value;
    const subject = document.getElementById('subjectSelect').value;
    
    if (!branch || !semester || !section || !subject) {
        showMessage('Please select all fields', 'error');
        return;
    }
    
    const classStudents = db.students.filter(s => 
        s.branch === branch && s.semester === parseInt(semester) && s.section === section
    );
    
    if (classStudents.length === 0) {
        showMessage('No students found for this class', 'error');
        return;
    }
    
    let html = `
        <h3>Enter Marks for ${subject}</h3>
        <div class="table-container">
            <table>
                <thead>
                    <tr><th>Roll No</th><th>Student Name</th><th>Mid Exam 1 (0-25)</th><th>Mid Exam 2 (0-25)</th><th>Assignment (0-5)</th><th>Calculated Internal</th>
                </thead>
                <tbody>
    `;
    
    classStudents.forEach(student => {
        const existingMark = db.marks.find(m => 
            m.studentId === student.id && m.subject === subject && m.semester === parseInt(semester)
        );
        
        html += `
            <tr data-student-id="${student.id}">
                <td>${student.rollNo}</td>
                <td>${student.name}</td>
                <td><input type="number" class="marks-input mid1" value="${existingMark?.mid1 || ''}" min="0" max="25" onchange="calculateStudentTotal(this)"></td>
                <td><input type="number" class="marks-input mid2" value="${existingMark?.mid2 || ''}" min="0" max="25" onchange="calculateStudentTotal(this)"></td>
                <td><input type="number" class="marks-input assignment" value="${existingMark?.assignment || ''}" min="0" max="5" onchange="calculateStudentTotal(this)"></td>
                <td class="calculated-total">${existingMark ? calculateInternalMarks(existingMark.mid1, existingMark.mid2, existingMark.assignment) : '-'}</td>
            </tr>
        `;
    });
    
    html += `</tbody></table></div>`;
    html += `<button class="btn btn-primary" onclick="saveMarksDraft()" style="margin-top: 20px;">Save Draft</button>`;
    
    document.getElementById('marksEntryTable').innerHTML = html;
    document.getElementById('submitSection').style.display = 'block';
}

function calculateStudentTotal(input) {
    const row = input.closest('tr');
    const mid1 = parseFloat(row.querySelector('.mid1').value) || 0;
    const mid2 = parseFloat(row.querySelector('.mid2').value) || 0;
    const assignment = parseFloat(row.querySelector('.assignment').value) || 0;
    const total = calculateInternalMarks(mid1, mid2, assignment);
    row.querySelector('.calculated-total').textContent = total;
}

function saveMarksDraft() {
    const branch = document.getElementById('branchSelect').value;
    const semester = parseInt(document.getElementById('semesterSelect').value);
    const section = document.getElementById('sectionSelect').value;
    const subject = document.getElementById('subjectSelect').value;
    
    const rows = document.querySelectorAll('#marksEntryTable tbody tr');
    let saved = 0;
    
    rows.forEach(row => {
        const studentId = parseInt(row.dataset.studentId);
        const mid1 = parseFloat(row.querySelector('.mid1').value) || 0;
        const mid2 = parseFloat(row.querySelector('.mid2').value) || 0;
        const assignment = parseFloat(row.querySelector('.assignment').value) || 0;
        
        if (mid1 > 25 || mid2 > 25 || assignment > 5) {
            showMessage(`Invalid marks for student ${studentId}`, 'error');
            return;
        }
        
        const existingIndex = db.marks.findIndex(m => 
            m.studentId === studentId && m.subject === subject && m.semester === semester
        );
        
        const markRecord = {
            studentId,
            subject,
            semester,
            section,
            branch,
            mid1,
            mid2,
            assignment,
            total: calculateInternalMarks(mid1, mid2, assignment),
            status: 'draft',
            faculty: currentUser.username,
            createdAt: new Date()
        };
        
        if (existingIndex >= 0) {
            db.marks[existingIndex] = { ...db.marks[existingIndex], ...markRecord };
        } else {
            db.marks.push(markRecord);
        }
        saved++;
    });
    
    saveData();
    addAuditLog(currentUser, 'Save Marks Draft', `Saved ${saved} marks for ${subject}`);
    showMessage(`${saved} marks saved as draft`, 'success');
}

function submitMarksToHOD() {
    const subject = document.getElementById('subjectSelect').value;
    const marksToSubmit = db.marks.filter(m => 
        m.subject === subject && m.status === 'draft' && m.faculty === currentUser.username
    );
    
    if (marksToSubmit.length === 0) {
        showMessage('No marks to submit', 'error');
        return;
    }
    
    marksToSubmit.forEach(m => m.status = 'submitted');
    saveData();
    addAuditLog(currentUser, 'Submit Marks', `Submitted ${marksToSubmit.length} marks for ${subject} to HOD`);
    showMessage('Marks submitted to HOD for approval', 'success');
}

// ==================== HOD FUNCTIONS ====================
function renderPendingApprovals() {
    const container = document.getElementById('mainContent');
    const pendingMarks = db.marks.filter(m => m.status === 'submitted');
    
    if (pendingMarks.length === 0) {
        container.innerHTML = '<h2>Pending Approvals</h2><p>No pending approvals</p>';
        return;
    }
    
    container.innerHTML = `
        <h2><i class="fas fa-clock"></i> Pending Approvals</h2>
        <div class="table-container">
            <table>
                <thead>
                    <tr><th>Student</th><th>Subject</th><th>Mid1</th><th>Mid2</th><th>Assignment</th><th>Total</th><th>Faculty</th><th>Actions</th></tr>
                </thead>
                <tbody>
                    ${pendingMarks.map(mark => {
                        const student = db.students.find(s => s.id === mark.studentId);
                        return `
                            <tr>
                                <td>${student?.name || 'N/A'}</td>
                                <td>${mark.subject}</td>
                                <td>${mark.mid1}</td>
                                <td>${mark.mid2}</td>
                                <td>${mark.assignment}</td>
                                <td>${mark.total}</td>
                                <td>${mark.faculty}</td>
                                <td>
                                    <button class="btn btn-sm btn-success" onclick="approveMarks(${mark.studentId}, '${mark.subject}')">Approve</button>
                                    <button class="btn btn-sm btn-danger" onclick="rejectMarks(${mark.studentId}, '${mark.subject}')">Reject</button>
                                </td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function approveMarks(studentId, subject) {
    const mark = db.marks.find(m => m.studentId === studentId && m.subject === subject);
    if (mark) {
        mark.status = 'approved';
        mark.approvedBy = currentUser.username;
        mark.approvedAt = new Date();
        saveData();
        addAuditLog(currentUser, 'Approve Marks', `Approved marks for student ${studentId} in ${subject}`);
        showMessage('Marks approved and locked', 'success');
        renderPendingApprovals();
    }
}

function rejectMarks(studentId, subject) {
    const mark = db.marks.find(m => m.studentId === studentId && m.subject === subject);
    if (mark) {
        mark.status = 'rejected';
        saveData();
        addAuditLog(currentUser, 'Reject Marks', `Rejected marks for student ${studentId} in ${subject}`);
        showMessage('Marks rejected', 'warning');
        renderPendingApprovals();
    }
}

function renderLockMarks() {
    const container = document.getElementById('mainContent');
    const approvedMarks = db.marks.filter(m => m.status === 'approved');
    
    container.innerHTML = `
        <h2><i class="fas fa-lock"></i> Lock Marks</h2>
        <div class="table-container">
            <table>
                <thead>
                    <tr><th>Student</th><th>Subject</th><th>Total</th><th>Status</th><th>Action</th></tr>
                </thead>
                <tbody>
                    ${approvedMarks.map(mark => {
                        const student = db.students.find(s => s.id === mark.studentId);
                        return `
                            <tr>
                                <td>${student?.name || 'N/A'}</td>
                                <td>${mark.subject}</td>
                                <td>${mark.total}</td>
                                <td>${mark.locked ? '🔒 Locked' : '✅ Approved'}</td>
                                <td>
                                    ${!mark.locked ? `<button class="btn btn-sm btn-warning" onclick="lockMarks(${mark.studentId}, '${mark.subject}')">Lock Final</button>` : 'Locked'}
                                </td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function lockMarks(studentId, subject) {
    const mark = db.marks.find(m => m.studentId === studentId && m.subject === subject);
    if (mark) {
        mark.locked = true;
        mark.lockedAt = new Date();
        mark.lockedBy = currentUser.username;
        saveData();
        addAuditLog(currentUser, 'Lock Marks', `Locked marks for student ${studentId} in ${subject}`);
        showMessage('Marks locked successfully', 'success');
        renderLockMarks();
    }
}

// ==================== STUDENT FUNCTIONS ====================
function renderViewMarks() {
    const container = document.getElementById('mainContent');
    const student = db.users.find(u => u.id === currentUser.id);
    const studentRecord = db.students.find(s => s.rollNo === student.rollNo);
    const studentMarks = db.marks.filter(m => m.studentId === studentRecord?.id);
    
    container.innerHTML = `
        <h2><i class="fas fa-eye"></i> My Marks</h2>
        ${studentMarks.length === 0 ? '<p>No marks available</p>' : `
            <div class="table-container">
                <table>
                    <thead>
                        <tr><th>Subject</th><th>Mid Exam 1</th><th>Mid Exam 2</th><th>Assignment</th><th>Total Internal</th><th>Status</th></tr>
                    </thead>
                    <tbody>
                        ${studentMarks.map(mark => `
                            <tr>
                                <td>${mark.subject}</td>
                                <td>${mark.mid1}</td>
                                <td>${mark.mid2}</td>
                                <td>${mark.assignment}</td>
                                <td><strong>${mark.total}</strong></td>
                                <td>${mark.locked ? '🔒 Finalized' : mark.status === 'approved' ? '✅ Approved' : '📝 Pending'}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            <button class="btn btn-primary" onclick="downloadMarksReport()" style="margin-top: 20px;">
                <i class="fas fa-download"></i> Download Report
            </button>
        `}
    `;
}

function downloadMarksReport() {
    const student = db.users.find(u => u.id === currentUser.id);
    const studentRecord = db.students.find(s => s.rollNo === student.rollNo);
    const studentMarks = db.marks.filter(m => m.studentId === studentRecord?.id);
    
    let report = `Mid Marks Report\n`;
    report += `Student: ${student.name} (${student.rollNo})\n`;
    report += `Branch: ${studentRecord.branch}, Semester: ${studentRecord.semester}, Section: ${studentRecord.section}\n`;
    report += `-`.repeat(50) + `\n`;
    report += `Subject\t\tMid1\tMid2\tAssign\tTotal\n`;
    report += `-`.repeat(50) + `\n`;
    
    studentMarks.forEach(mark => {
        report += `${mark.subject}\t\t${mark.mid1}\t${mark.mid2}\t${mark.assignment}\t${mark.total}\n`;
    });
    
    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `marks_${student.rollNo}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    
    showMessage('Report downloaded successfully', 'success');
}

// ==================== REPORT FUNCTIONS ====================
function renderSystemReports() {
    const container = document.getElementById('mainContent');
    const totalUsers = db.users.length;
    const totalStudents = db.students.length;
    const totalMarks = db.marks.length;
    const approvedMarks = db.marks.filter(m => m.status === 'approved').length;
    
    container.innerHTML = `
        <h2><i class="fas fa-chart-bar"></i> System Reports</h2>
        <div class="card-grid">
            <div class="stat-card"><i class="fas fa-users"></i><h3>Total Users</h3><h2>${totalUsers}</h2></div>
            <div class="stat-card"><i class="fas fa-user-graduate"></i><h3>Students</h3><h2>${totalStudents}</h2></div>
            <div class="stat-card"><i class="fas fa-file-alt"></i><h3>Marks Records</h3><h2>${totalMarks}</h2></div>
            <div class="stat-card"><i class="fas fa-check-circle"></i><h3>Approved Marks</h3><h2>${approvedMarks}</h2></div>
        </div>
        <button class="btn btn-success" onclick="exportToExcel()"><i class="fas fa-file-excel"></i> Export to Excel</button>
        <button class="btn btn-primary" onclick="exportToPDF()" style="margin-left: 10px;"><i class="fas fa-file-pdf"></i> Export to PDF</button>
    `;
}

function exportToExcel() {
    const data = db.marks.map(mark => {
        const student = db.students.find(s => s.id === mark.studentId);
        return {
            'Student Name': student?.name || 'N/A',
            'Roll No': student?.rollNo || 'N/A',
            'Subject': mark.subject,
            'Mid Exam 1': mark.mid1,
            'Mid Exam 2': mark.mid2,
            'Assignment': mark.assignment,
            'Total Internal': mark.total,
            'Status': mark.status,
            'Locked': mark.locked ? 'Yes' : 'No'
        };
    });
    
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Marks Data');
    XLSX.writeFile(wb, `marks_report_${new Date().toISOString().split('T')[0]}.xlsx`);
    showMessage('Excel report exported successfully', 'success');
}

function exportToPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    doc.text('Mid Marks Management System Report', 14, 20);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);
    
    const tableData = db.marks.map(mark => {
        const student = db.students.find(s => s.id === mark.studentId);
        return [student?.name || 'N/A', mark.subject, mark.mid1, mark.mid2, mark.assignment, mark.total];
    });
    
    doc.autoTable({
        head: [['Student', 'Subject', 'Mid1', 'Mid2', 'Assignment', 'Total']],
        body: tableData,
        startY: 40
    });
    
    doc.save(`marks_report_${new Date().toISOString().split('T')[0]}.pdf`);
    showMessage('PDF report exported successfully', 'success');
}

// ==================== DASHBOARD CONTENT DISPATCHER ====================
let currentUser = null;

function renderDashboardContent(user, view) {
    currentUser = user;
    const container = document.getElementById('mainContent');
    
    if (user.role === 'Admin') {
        if (view === 'Dashboard') {
            container.innerHTML = `<h2>Welcome, ${user.name}</h2><div class="card-grid"><div class="stat-card"><i class="fas fa-chart-line"></i><h3>System Overview</h3><p>Manage users, configure settings, and monitor system activity</p></div></div>`;
        } else if (view === 'ManageUsers') renderManageUsers();
        else if (view === 'AcademicSettings') renderAcademicSettings();
        else if (view === 'MarkLimits') renderMarkLimits();
        else if (view === 'SystemReports') renderSystemReports();
        else if (view === 'AuditLogs') renderAuditLogs();
    } else if (user.role === 'HOD') {
        if (view === 'Dashboard') {
            container.innerHTML = `<h2>Welcome, ${user.name}</h2><div class="card-grid"><div class="stat-card"><i class="fas fa-chalkboard-user"></i><h3>Department: ${user.dept}</h3><p>Review and approve marks, generate department reports</p></div></div>`;
        } else if (view === 'PendingApprovals') renderPendingApprovals();
        else if (view === 'LockMarks') renderLockMarks();
        else if (view === 'DepartmentReports') renderSystemReports();
    } else if (user.role === 'Faculty') {
        if (view === 'Dashboard') {
            container.innerHTML = `<h2>Welcome, ${user.name}</h2><div class="card-grid"><div class="stat-card"><i class="fas fa-person-chalkboard"></i><h3>Faculty Dashboard</h3><p>Enter marks, manage submissions, generate reports</p></div></div>`;
        } else if (view === 'EnterMarks') renderEnterMarks();
        else if (view === 'Submissions') renderSubmissions();
        else if (view === 'ClassReports') renderSystemReports();
    } else if (user.role === 'Student') {
        if (view === 'Dashboard') {
            container.innerHTML = `<h2>Welcome, ${user.name}</h2><div class="card-grid"><div class="stat-card"><i class="fas fa-user-graduate"></i><h3>Student Dashboard</h3><p>View your marks and download reports</p></div></div>`;
        } else if (view === 'ViewMarks') renderViewMarks();
        else if (view === 'DownloadReport') renderViewMarks();
    }
}

function renderAcademicSettings() {
    const container = document.getElementById('mainContent');
    container.innerHTML = `
        <h2>Academic Settings</h2>
        <div class="form-card">
            <div class="form-group">
                <label>Branches (comma separated)</label>
                <input type="text" id="branches" value="${db.academicConfig.branches.join(',')}">
            </div>
            <div class="form-group">
                <label>Semesters (comma separated)</label>
                <input type="text" id="semesters" value="${db.academicConfig.semesters.join(',')}">
            </div>
            <div class="form-group">
                <label>Sections (comma separated)</label>
                <input type="text" id="sections" value="${db.academicConfig.sections.join(',')}">
            </div>
            <button class="btn btn-primary" onclick="saveAcademicSettings()">Save Settings</button>
        </div>
    `;
}

function renderMarkLimits() {
    const container = document.getElementById('mainContent');
    container.innerHTML = `
        <h2>Mark Limits Configuration</h2>
        <div class="form-card">
            <div class="form-group">
                <label>Mid Exam Maximum Marks</label>
                <input type="number" id="midMax" value="${db.academicConfig.markLimits.midExamMax}">
            </div>
            <div class="form-group">
                <label>Assignment Maximum Marks</label>
                <input type="number" id="assMax" value="${db.academicConfig.markLimits.assignmentMax}">
            </div>
            <div class="form-group">
                <label>Total Internal Marks</label>
                <input type="number" id="totalInternal" value="${db.academicConfig.markLimits.totalInternal}" readonly>
            </div>
            <button class="btn btn-primary" onclick="saveMarkLimits()">Save Limits</button>
        </div>
    `;
}

function renderSubmissions() {
    const container = document.getElementById('mainContent');
    const facultyMarks = db.marks.filter(m => m.faculty === currentUser.username);
    
    container.innerHTML = `
        <h2>My Submissions</h2>
        <div class="table-container">
            <table>
                <thead><tr><th>Student</th><th>Subject</th><th>Mid1</th><th>Mid2</th><th>Assignment</th><th>Total</th><th>Status</th></tr></thead>
                <tbody>
                    ${facultyMarks.map(mark => {
                        const student = db.students.find(s => s.id === mark.studentId);
                        return `<tr><td>${student?.name || 'N/A'}</td><td>${mark.subject}</td><td>${mark.mid1}</td><td>${mark.mid2}</td><td>${mark.assignment}</td><td>${mark.total}</td><td>${mark.status}</td></tr>`;
                    }).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function renderAuditLogs() {
    const container = document.getElementById('mainContent');
    container.innerHTML = `
        <h2>Audit Logs</h2>
        <div class="table-container">
            <table>
                <thead><tr><th>User</th><th>Role</th><th>Action</th><th>Details</th><th>Timestamp</th></tr></thead>
                <tbody>
                    ${db.auditLogs.slice().reverse().map(log => `
                        <tr>
                            <td>${log.user}</td>
                            <td>${log.role}</td>
                            <td>${log.action}</td>
                            <td>${log.details}</td>
                            <td>${new Date(log.timestamp).toLocaleString()}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function saveAcademicSettings() {
    db.academicConfig.branches = document.getElementById('branches').value.split(',').map(s => s.trim());
    db.academicConfig.semesters = document.getElementById('semesters').value.split(',').map(s => parseInt(s.trim()));
    db.academicConfig.sections = document.getElementById('sections').value.split(',').map(s => s.trim());
    saveData();
    showMessage('Academic settings saved', 'success');
}

function saveMarkLimits() {
    db.academicConfig.markLimits.midExamMax = parseInt(document.getElementById('midMax').value);
    db.academicConfig.markLimits.assignmentMax = parseInt(document.getElementById('assMax').value);
    db.academicConfig.markLimits.totalInternal = db.academicConfig.markLimits.midExamMax + db.academicConfig.markLimits.assignmentMax;
    document.getElementById('totalInternal').value = db.academicConfig.markLimits.totalInternal;
    saveData();
    showMessage('Mark limits updated', 'success');
}

function editUser(id) {
    showMessage('Edit functionality - Would open modal with user details', 'info');
}

function deleteUser(id) {
    if (confirm('Are you sure you want to delete this user?')) {
        db.users = db.users.filter(u => u.id !== id);
        saveData();
        addAuditLog(currentUser, 'Delete User', `Deleted user ID: ${id}`);
        showMessage('User deleted successfully', 'success');
        renderDashboardContent(currentUser, 'ManageUsers');
    }
}

function logout() {
    addAuditLog(currentUser, 'Logout', 'User logged out');
    currentUser = null;
    renderLogin();
}

// Make functions global
window.renderDashboardContent = renderDashboardContent;
window.togglePassword = togglePassword;
window.autoFill = autoFill;
window.logout = logout;
window.showAddUserModal = showAddUserModal;
window.editUser = editUser;
window.deleteUser = deleteUser;
window.updateSubjects = updateSubjects;
window.loadStudentsForMarks = loadStudentsForMarks;
window.calculateStudentTotal = calculateStudentTotal;
window.saveMarksDraft = saveMarksDraft;
window.submitMarksToHOD = submitMarksToHOD;
window.approveMarks = approveMarks;
window.rejectMarks = rejectMarks;
window.lockMarks = lockMarks;
window.downloadMarksReport = downloadMarksReport;
window.exportToExcel = exportToExcel;
window.exportToPDF = exportToPDF;
window.saveAcademicSettings = saveAcademicSettings;
window.saveMarkLimits = saveMarkLimits;

// Initialize app
renderLogin();