/**
 * Hospital Management System - Authentication Logic
 * Signup, Login, Input Validations aur Role-based Redirects handle karta hai.
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- Elements Fetching ---
    const signupForm = document.getElementById('signup-form');
    const loginForm = document.getElementById('login-form');
    const errorAlert = document.getElementById('error-alert');
    const successAlert = document.getElementById('success-alert');

    // Helper function alerts ko manage karnay k liye
    const showAlert = (element, message) => {
        if (!element) return;
        element.textContent = message;
        element.style.display = 'block';
    };

    const hideAlerts = () => {
        if (errorAlert) errorAlert.style.display = 'none';
        if (successAlert) successAlert.style.display = 'none';
    };

    // --- Role-based Redirection Mapping ---
    const redirectToDashboard = (role) => {
        switch(role) {
            case 'Admin':
                window.location.href = 'admin-dashboard.html';
                break;
            case 'Doctor':
                window.location.href = 'doctor-dashboard.html';
                break;
            case 'Receptionist':
                window.location.href = 'receptionist-dashboard.html';
                break;
            default:
                window.location.href = 'index.html';
        }
    };

    // --- SIGN UP LOGIC ---
    if (signupForm) {
        signupForm.addEventListener('submit', (e) => {
            e.preventDefault(); // Form reload rokna hai
            hideAlerts();

            // Inputs se data get karna
            const name = document.getElementById('fullName').value.trim();
            const email = document.getElementById('email').value.trim();
            const role = document.getElementById('role').value;
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirmPassword').value;

            // 1. Passwords matching check
            if (password !== confirmPassword) {
                showAlert(errorAlert, "Error: Passwords do not match!");
                return;
            }

            // 2. Email duplication check
            const existingUsers = window.StorageApp.getUsers();
            const isEmailTaken = existingUsers.some(user => user.email.toLowerCase() === email.toLowerCase());
            
            if (isEmailTaken) {
                showAlert(errorAlert, "Error: This email is already registered!");
                return;
            }

            // 3. New User Object ready karna (Unique ID k sath)
            const newUser = {
                id: 'u' + Date.now(), // Unique ID generate karnay ka asan tareeqa
                name: name,
                email: email,
                password: password, // Plain text as per project scope rules
                role: role
            };

            // 4. LocalStorage main save karna aur Login page par bhejna
            window.StorageApp.saveUser(newUser);
            showAlert(successAlert, "Registration successful! Redirecting to login...");
            
            signupForm.reset();

            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
        });
    }

    // --- LOGIN LOGIC ---
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            hideAlerts();

            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value;

            // 1. Users list laana
            const users = window.StorageApp.getUsers();

            // 2. Matching user dhoondna
            const foundUser = users.find(user => 
                user.email.toLowerCase() === email.toLowerCase() && user.password === password
            );

            if (!foundUser) {
                showAlert(errorAlert, "Invalid email or password. Please try again.");
                return;
            }

            // 3. Active session set karna (currentUser key main sensitive info password skip kar saktay hain)
            const sessionUser = {
                id: foundUser.id,
                name: foundUser.name,
                email: foundUser.email,
                role: foundUser.role
            };
            
            window.StorageApp.setCurrentUser(sessionUser);

            // 4. Role-based redirect karna
            redirectToDashboard(sessionUser.role);
        });
    }
});