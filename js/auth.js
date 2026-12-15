// Frontend-only register/login (data is saved in the browser's localStorage)

async function hashPassword(text) {
    const data = new TextEncoder().encode(text);
    const buf = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(buf))
        .map(b => b.toString(16).padStart(2, "0")).join("");
}

function getStudents() {
    try { return JSON.parse(localStorage.getItem("students")) || []; }
    catch (e) { return []; }
}

function showMessage(text, ok) {
    const box = document.getElementById("msg");
    if (!box) return;
    box.textContent = text;
    box.style.color = ok ? "green" : "red";
    box.style.fontWeight = "bold";
}

// ---------- REGISTER ----------
const registerForm = document.getElementById("registerForm");
if (registerForm) {
    registerForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        const f = registerForm;

        if (f.password.value !== f.confirm_password.value) {
            showMessage("Passwords is incorrect.", false);
            return;
        }

        const students = getStudents();
        const email = f.email.value.trim().toLowerCase();
        if (students.some(s => s.email === email)) {
            showMessage("This email is already registered.", false);
            return;
        }

        students.push({
            id: students.length + 1,
            fullname: f.fullname.value.trim(),
            email: email,
            phone: f.phone.value,
            dob: f.dob.value,
            college: f.college.value.trim(),
            branch: f.branch.value,
            semester: f.semester.value,
            cgpa: f.cgpa.value,
            backlogs: f.backlogs.value,
            passwordHash: await hashPassword(f.password.value)
        });
        localStorage.setItem("students", JSON.stringify(students));

        showMessage("Registration successful! going to Login page...", true);
        setTimeout(() => { window.location.href = "login.html"; }, 1500);
    });
}

// ---------- LOGIN ----------
const loginForm = document.getElementById("loginForm");
if (loginForm) {
    loginForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        const email = loginForm.email.value.trim().toLowerCase();
        const password = loginForm.password.value;
        const role = loginForm.role.value;

        if (role === "admin") {
            if (email === "admin@example.com" && password === "admin123") {
                localStorage.setItem("loggedIn", JSON.stringify({ role: "admin", email: email }));
                window.location.href = "admin_dashboard.html";
            } else {
                showMessage("Admin email or password is incorrect.", false);
            }
            return;
        }

        const hash = await hashPassword(password);
        const student = getStudents().find(
            s => s.email === email && s.passwordHash === hash
        );

        if (student) {
            localStorage.setItem("loggedIn", JSON.stringify({
                role: "student", email: student.email, name: student.fullname
            }));
            window.location.href = "student_dashboard.html";
        } else {
            showMessage("Email or password is incorrect.", false);
        }
    });
}

// ---------- FORGOT PASSWORD ----------
const forgotForm = document.getElementById("forgotForm");
if (forgotForm) {
    forgotForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        const email = forgotForm.email.value.trim().toLowerCase();
        const newPassword = forgotForm.new_password.value;
        const confirmPassword = forgotForm.confirm_password.value;

        if (newPassword !== confirmPassword) {
            showMessage("Passwords do not match.", false);
            return;
        }

        const students = getStudents();
        const student = students.find(s => s.email === email);
        if (!student) {
            showMessage("No student account found with this email.", false);
            return;
        }

        student.passwordHash = await hashPassword(newPassword);
        localStorage.setItem("students", JSON.stringify(students));

        showMessage("Password reset successful! going to Login page...", true);
        setTimeout(() => { window.location.href = "login.html"; }, 1500);
    });
}