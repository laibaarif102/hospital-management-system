/**
 * Hospital Management System - Dashboard Logic Controller
 * Route guards security checkpoint, render data list and handling logging out sessions.
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. ROUTE GUARD: Check active session details on load
    const currentUser = window.StorageApp.getCurrentUser();

    if (!currentUser) {
        // Agar session nahi hai, foran login page par bhej do
        window.location.href = 'login.html';
        return;
    }

    // 2. PAGE ROLE AUTHORIZATION SECURITY
    const currentPage = window.location.pathname.split('/').pop();

    if (currentPage === 'admin-dashboard.html' && currentUser.role !== 'Admin') {
        alert("Unauthorized access! Redirecting to your panel.");
        redirectUserByRole(currentUser.role);
    }
    if (currentPage === 'doctor-dashboard.html' && currentUser.role !== 'Doctor') {
        alert("Unauthorized access! Redirecting to your panel.");
        redirectUserByRole(currentUser.role);
    }
    if (currentPage === 'receptionist-dashboard.html' && currentUser.role !== 'Receptionist') {
        alert("Unauthorized access! Redirecting to your panel.");
        redirectUserByRole(currentUser.role);
    }

    function redirectUserByRole(role) {
        if (role === 'Admin') window.location.href = 'admin-dashboard.html';
        else if (role === 'Doctor') window.location.href = 'doctor-dashboard.html';
        else if (role === 'Receptionist') window.location.href = 'receptionist-dashboard.html';
    }

    // 3. DYNAMIC WELCOME MESSAGE SETTING
    const welcomeHeading = document.getElementById('welcome-message');
    if (welcomeHeading) {
        welcomeHeading.textContent = `Welcome, ${currentUser.name}`;
    }

    // 4. LOGOUT EVENT HANDLING
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            window.StorageApp.clearCurrentUser(); // Sirf currentUser delete kare ga
            window.location.href = 'login.html';
        });
    }

    // ==========================================
    // ADMIN PANEL OPERATIONS (DOCTORS MANAGEMENT)
    // ==========================================
    if (currentPage === 'admin-dashboard.html') {
        const addDoctorForm = document.getElementById('add-doctor-form');
        const doctorsTableBody = document.getElementById('doctors-table-body');
        const docError = document.getElementById('doctor-error');

        // Function: Render doctors list dynamically
        const renderDoctors = () => {
            if (!doctorsTableBody) return;
            doctorsTableBody.innerHTML = '';
            
            const allUsers = window.StorageApp.getUsers();
            // Filter out only doctors from the users collection
            const doctors = allUsers.filter(user => user.role === 'Doctor');

            if (doctors.length === 0) {
                doctorsTableBody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:var(--text-muted);">No doctors registered yet.</td></tr>`;
                return;
            }

            doctors.forEach(doc => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${doc.id}</td>
                    <td>${doc.name}</td>
                    <td>${doc.email}</td>
                    <td>
                        <button class="btn btn-danger btn-delete" data-id="${doc.id}" style="padding: 0.25rem 0.625rem; font-size: 0.85rem;">Delete</button>
                    </td>
                `;
                doctorsTableBody.appendChild(tr);
            });

            // Delete click events binding
            document.querySelectorAll('.btn-delete').forEach(button => {
                button.addEventListener('click', (e) => {
                    const idToDelete = e.target.getAttribute('data-id');
                    deleteDoctor(idToDelete);
                });
            });
        };

        // Function: Delete doctor from localStorage array
        const deleteDoctor = (id) => {
            let allUsers = window.StorageApp.getUsers();
            allUsers = allUsers.filter(user => user.id !== id);
            localStorage.setItem('users', JSON.stringify(allUsers)); // Update database back
            renderDoctors();
        };

        // Event: Add Doctor form submit handler
        if (addDoctorForm) {
            addDoctorForm.addEventListener('submit', (e) => {
                e.preventDefault();
                docError.style.display = 'none';

                const name = document.getElementById('docName').value.trim();
                const email = document.getElementById('docEmail').value.trim();
                const password = document.getElementById('docPassword').value;

                // Email duplicate handling check
                const allUsers = window.StorageApp.getUsers();
                if (allUsers.some(u => u.email.toLowerCase() === email.toLowerCase())) {
                    docError.textContent = "This email is already registered.";
                    docError.style.display = 'block';
                    return;
                }

                const newDoctor = {
                    id: 'doc' + Date.now(),
                    name: name,
                    email: email,
                    password: password,
                    role: 'Doctor' // Auto-set required rule
                };

                window.StorageApp.saveUser(newDoctor);
                addDoctorForm.reset();
                renderDoctors();
            });
        }

        // Initial render execution
        renderDoctors();
    }

    // ==========================================
    // DOCTOR PANEL OPERATIONS (READ-ONLY VIEWS)
    // ==========================================
    if (currentPage === 'doctor-dashboard.html') {
        const doctorAppointmentsBody = document.getElementById('doctor-appointments-body');
        
        const renderDoctorAppointments = () => {
            if (!doctorAppointmentsBody) return;
            doctorAppointmentsBody.innerHTML = '';

            const allAppointments = window.StorageApp.getAppointments();
            // Filter appointments specific to logged-in doctor
            const myAppointments = allAppointments.filter(app => app.doctorId === currentUser.id);

            if (myAppointments.length === 0) {
                doctorAppointmentsBody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:var(--text-muted);">No appointments assigned to you.</td></tr>`;
                return;
            }

            myAppointments.forEach(app => {
                const tr = document.createElement('tr');
                let statusBadgeClass = `badge-${app.status.toLowerCase()}`;
                
                tr.innerHTML = `
                    <td>${app.id}</td>
                    <td>${app.patientName}</td>
                    <td>${app.date}</td>
                    <td><span class="badge ${statusBadgeClass}">${app.status}</span></td>
                `;
                doctorAppointmentsBody.appendChild(tr);
            });
        };

        renderDoctorAppointments();
    }
});