/**
 * Hospital Management System - Storage Helper Utilities
 * LocalStorage API ka use kartay huay saara data handle karta hai.
 */

// --- Core LocalStorage Getter & Setter Helpers ---

/**
 * LocalStorage se data nikal kar usay JSON main parse karta hai.
 */
const getStorageItem = (key) => {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    } catch (error) {
        console.error(`LocalStorage se key "${key}" read karnay main error hai:`, error);
        return null;
    }
};

/**
 * Data ko JSON string bana kar LocalStorage main save karta hai.
 */
const setStorageItem = (key, data) => {
    try {
        localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
        console.error(`LocalStorage main key "${key}" write karnay main error hai:`, error);
    }
};

// --- Users & Authentication Storage ---

/**
 * Sabhi registered users ki list nikalta hai.
 */
const getUsers = () => {
    return getStorageItem('users') || [];
};

/**
 * Naye user ko users array main save karta hai.
 */
const saveUser = (newUser) => {
    const users = getUsers();
    users.push(newUser);
    setStorageItem('users', users);
};

/**
 * Is waqt jo user logged in hai, us ka session nikalta hai.
 */
const getCurrentUser = () => {
    return getStorageItem('currentUser');
};

/**
 * Active logged-in user ka session save karta hai.
 */
const setCurrentUser = (user) => {
    setStorageItem('currentUser', user);
};

/**
 * Logout k waqt sirf currentUser ko clear karta hai (baaki data delete nahi hota).
 */
const clearCurrentUser = () => {
    localStorage.removeItem('currentUser');
};

// --- Patients Storage ---

/**
 * Sabhi registered patients ki list nikalta hai.
 */
const getPatients = () => {
    return getStorageItem('patients') || [];
};

/**
 * Naye patient ko save karta hai.
 */
const savePatient = (newPatient) => {
    const patients = getPatients();
    patients.push(newPatient);
    setStorageItem('patients', patients);
};

// --- Appointments Storage ---

/**
 * Sabhi appointments ki list nikalta hai.
 */
const getAppointments = () => {
    return getStorageItem('appointments') || [];
};

/**
 * Nayi appointment book kar k save karta hai.
 */
const saveAppointment = (newAppointment) => {
    const appointments = getAppointments();
    appointments.push(newAppointment);
    setStorageItem('appointments', appointments);
};

/**
 * Kisi purani appointment ka status (Pending -> Confirmed -> Done) update karta hai.
 */
const updateAppointmentStatus = (appointmentId, newStatus) => {
    const appointments = getAppointments();
    const index = appointments.findIndex(app => app.id === appointmentId);
    if (index !== -1) {
        appointments[index].status = newStatus;
        setStorageItem('appointments', appointments);
        return true;
    }
    return false;
};

// In sabhi functions ko global window object main expose kar rahay hain takay baaki files main use ho sakain
window.StorageApp = {
    getUsers,
    saveUser,
    getCurrentUser,
    setCurrentUser,
    clearCurrentUser,
    getPatients,
    savePatient,
    getAppointments,
    saveAppointment,
    updateAppointmentStatus
};