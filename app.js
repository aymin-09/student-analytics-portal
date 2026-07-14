// ==========================================
// 1. LOGIN VALIDATION LOGIC
// ==========================================
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', function (e) {
        e.preventDefault(); 
        
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const emailError = document.getElementById('emailError');
        const passwordError = document.getElementById('passwordError');
        
        let isValid = true;
        
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(email)) {
            emailError.textContent = "Please enter a valid email address.";
            isValid = false;
        } else {
            emailError.textContent = "";
        }
        
        if (password.length < 8) {
            passwordError.textContent = "Password must be at least 8 characters long.";
            isValid = false;
        } else {
            passwordError.textContent = "";
        }
        
        if (isValid) {
            window.location.href = "index.html";
        }
    });
}

// ==========================================
// 2. DATASET & DASHBOARD STATE
// ==========================================
const students = [
    { id: "S001", name: "Ahmed Khan", grade: 85, attendance: 92, status: "Passed" },
    { id: "S002", name: "Sara Fatima", grade: 45, attendance: 70, status: "Failed" },
    { id: "S003", name: "Zainab Raza", grade: 92, attendance: 96, status: "Passed" },
    { id: "S004", name: "Bilal Malik", grade: 58, attendance: 82, status: "Failed" },
    { id: "S005", name: "Hamza Siddiqui", grade: 78, attendance: 88, status: "Passed" }
];

let performanceChart = null; // Chart variable

// Execute Only if we are on index.html
if (document.getElementById('studentTable')) {
    const tableBody = document.getElementById('tableBody');
    const searchInput = document.getElementById('searchInput');
    const statusFilter = document.getElementById('statusFilter');
    
    const totalStudentsEl = document.getElementById('totalStudents');
    const avgScoreEl = document.getElementById('avgScore');
    const avgAttendanceEl = document.getElementById('avgAttendance');

    // Run KPIs Calculations
    function calculateKPIs() {
        const total = students.length;
        const avgGrade = (students.reduce((acc, curr) => acc + curr.grade, 0) / total).toFixed(1);
        const avgAtt = (students.reduce((acc, curr) => acc + curr.attendance, 0) / total).toFixed(1);

        totalStudentsEl.textContent = total;
        avgScoreEl.textContent = `${avgGrade}%`;
        avgAttendanceEl.textContent = `${avgAtt}%`;
    }

    // Populate Table
    function renderTable(data) {
        tableBody.innerHTML = "";
        data.forEach(student => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${student.id}</td>
                <td><strong>${student.name}</strong></td>
                <td>${student.grade}%</td>
                <td>${student.attendance}%</td>
                <td><span class="badge ${student.status.toLowerCase()}">${student.status}</span></td>
            `;
            tableBody.appendChild(row);
        });
    }

    // Live search & filters logic
    function filterData() {
        const query = searchInput.value.toLowerCase().trim();
        const activeStatus = statusFilter.value;

        const filtered = students.filter(student => {
            const matchesSearch = student.name.toLowerCase().includes(query);
            const matchesStatus = (activeStatus === "all") || (student.status === activeStatus);
            return matchesSearch && matchesStatus;
        });

        renderTable(filtered);
    }

    searchInput.addEventListener('input', filterData);
    statusFilter.addEventListener('change', filterData);

    // ==========================================
    // 3. CHART.JS INTEGRATION (ANALYTICS)
    // ==========================================
    function initializeChart() {
        const ctx = document.getElementById('analyticsChart').getContext('2d');
        
        // Prepare data from our students list
        const names = students.map(s => s.name);
        const grades = students.map(s => s.grade);
        const attendance = students.map(s => s.attendance);

        if (performanceChart) {
            performanceChart.destroy(); // Destroy previous instance if updating
        }

        performanceChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: names,
                datasets: [
                    {
                        label: 'Grade (%)',
                        data: grades,
                        backgroundColor: 'rgba(13, 148, 136, 0.7)',
                        borderColor: 'rgb(13, 148, 136)',
                        borderWidth: 1,
                        yAxisID: 'y'
                    },
                    {
                        label: 'Attendance (%)',
                        data: attendance,
                        type: 'line',
                        borderColor: '#f59e0b',
                        backgroundColor: 'transparent',
                        borderWidth: 2,
                        tension: 0.3,
                        yAxisID: 'y'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        title: { display: true, text: 'Percentage (%)' }
                    }
                }
            }
        });
    }

    // ==========================================
    // 4. ADD NEW STUDENT MODAL LOGIC
    // ==========================================
    const studentModal = document.getElementById('studentModal');
    const openModalBtn = document.getElementById('openModalBtn');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const cancelModalBtn = document.getElementById('cancelModalBtn');
    const addStudentForm = document.getElementById('addStudentForm');

    // Toggle Modal visibility
    function toggleModal(show) {
        if (show) {
            studentModal.classList.add('active');
        } else {
            studentModal.classList.remove('active');
            addStudentForm.reset();
        }
    }

    if (openModalBtn) openModalBtn.addEventListener('click', () => toggleModal(true));
    if (closeModalBtn) closeModalBtn.addEventListener('click', () => toggleModal(false));
    if (cancelModalBtn) cancelModalBtn.addEventListener('click', () => toggleModal(false));

    // Submit New Student Form
    if (addStudentForm) {
        addStudentForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const name = document.getElementById('studentName').value.trim();
            const grade = parseInt(document.getElementById('studentGrade').value);
            const attendance = parseInt(document.getElementById('studentAttendance').value);

            // Auto determine Status (50% is passing threshold)
            const status = (grade >= 50) ? "Passed" : "Failed";

            // Create sequential unique ID
            const nextIdNum = students.length + 1;
            const id = `S${nextIdNum.toString().padStart(3, '0')}`;

            // Push to main dataset array
            students.push({ id, name, grade, attendance, status });

            // Refresh all UI elements instantly
            calculateKPIs();
            renderTable(students);
            initializeChart(); // Update Chart dynamically

            // Close Modal popup
            toggleModal(false);
        });
    }

    // Initial Dashboard Setup
    calculateKPIs();
    renderTable(students);
}

// ==========================================
// 5. COLLAPSIBLE NAV DRAWER FOR MOBILE
// ==========================================
const menuToggle = document.getElementById('menuToggle');
const sidebar = document.getElementById('sidebar');

if (menuToggle && sidebar) {
    menuToggle.addEventListener('click', () => {
        sidebar.classList.toggle('open');
    });

    document.addEventListener('click', (e) => {
        if (!sidebar.contains(e.target) && !menuToggle.contains(e.target) && sidebar.classList.contains('open')) {
            sidebar.classList.remove('open');
        }
    });
}

// ==========================================
// 6. SIDEBAR NAVIGATION SWITCHER
// ==========================================
const navDashboard = document.getElementById('navDashboard');
const navStudents = document.getElementById('navStudents');
const navAnalytics = document.getElementById('navAnalytics');

const dashboardSection = document.getElementById('dashboardSection');
const studentsSection = document.getElementById('studentsSection');
const analyticsSection = document.getElementById('analyticsSection');

const pageTitle = document.getElementById('pageTitle');
const allNavLinks = [navDashboard, navStudents, navAnalytics];
const allSections = [dashboardSection, studentsSection, analyticsSection];

function switchView(targetLink, targetSection, titleText) {
    // Hide sections
    allSections.forEach(section => {
        if(section) section.style.display = 'none';
    });
    allNavLinks.forEach(link => {
        if(link) link.classList.remove('active');
    });

    // Show selected elements
    if (targetSection) targetSection.style.display = 'block';
    if (targetLink) targetLink.classList.add('active');
    if (pageTitle) pageTitle.textContent = titleText;

    // Render chart only when Analytics section becomes visible
    if (targetSection === analyticsSection) {
        initializeChart();
    }
}

if (navDashboard) {
    navDashboard.addEventListener('click', (e) => {
        e.preventDefault();
        switchView(navDashboard, dashboardSection, "Student Performance Analytics Portal");
    });
}

if (navStudents) {
    navStudents.addEventListener('click', (e) => {
        e.preventDefault();
        switchView(navStudents, studentsSection, "Student Directory & Management");
    });
}

if (navAnalytics) {
    navAnalytics.addEventListener('click', (e) => {
        e.preventDefault();
        switchView(navAnalytics, analyticsSection, "Advanced Academic Analytics");
    });
}