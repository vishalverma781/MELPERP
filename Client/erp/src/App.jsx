import { useState } from "react";
import "./index.css";
import Swal from "sweetalert2";
import axios from "axios";
import Sidebar from "./components/Sidebar";
import LoginPage from "./components/LoginPage";

function App() {
    const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem("token"));
    const [role, setRole] = useState(localStorage.getItem("role") || "");
    const [loading, setLoading] = useState(false);

    const handleLogin = async ({ identifier, password, isAdmin, rememberMe }) => {
        setLoading(true);

        try {
            const url = isAdmin
                ? `${import.meta.env.VITE_API_URL}/user/login`
                : `${import.meta.env.VITE_API_URL}/employees/login`;

            const res = await axios.post(url, { identifier, password });

            // Role check
            if (
                isAdmin &&
                !(res.data.role === "Admin" || res.data.role === "SuperAdmin")
            ) {
                Swal.fire({
                    title: "Access Denied",
                    text: "You do not have administrator privileges.",
                    icon: "error",
                    confirmButtonColor: "#2563eb",
                });
                setLoading(false);
                return;
            }

            if (!isAdmin && res.data.role !== "Employee") {
                Swal.fire({
                    title: "Access Denied",
                    text: "You do not have employee privileges.",
                    icon: "error",
                    confirmButtonColor: "#2563eb",
                });
                setLoading(false);
                return;
            }

            // ✅ Store tokens and roles
            localStorage.setItem("token", res.data.token);
            localStorage.setItem("role", res.data.role);
            localStorage.setItem("userId", res.data.user);

            // ✅ Set userType for Sidebar dual login
            localStorage.setItem("userType", isAdmin ? "admin" : "employee");

            // ✅ Store currentUser profile
            localStorage.setItem(
                "currentUser",
                JSON.stringify({
                    _id: res.data.user,
                    username: isAdmin
                        ? identifier
                        : res.data.username || res.data.fullName,
                    role: res.data.role,
                }),
            );

            setLoggedIn(true);
            setRole(res.data.role);

            Swal.fire({
                title: "Login Successful!",
                text: `Welcome back, ${res.data.role}!`,
                icon: "success",
                confirmButtonColor: "#2563eb",
                timer: 1600,
                showConfirmButton: false,
            });
        } catch (err) {
            Swal.fire({
                title: "Login Failed",
                text: err.response?.data?.message || "Invalid credentials or server error.",
                icon: "error",
                confirmButtonColor: "#2563eb",
                confirmButtonText: "Try Again",
            });
        } finally {
            setLoading(false);
        }
    };

    // ✅ If logged in, show the Sidebar & ERP Application
    if (loggedIn) {
        return <Sidebar />;
    }

    // ✅ Render the world-class NHAI-style MahakalInfra Login Page
    return <LoginPage onLogin={handleLogin} loading={loading} />;
}

export default App;
