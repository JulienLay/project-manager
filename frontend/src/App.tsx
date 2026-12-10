import "./App.css";
import { Routes, Route, Navigate } from "react-router-dom";
import Projects from "./pages/Projects";
import Login from "./pages/Login";
import { useAuth } from "./contexts/AuthContext";

function App() {
    const { isAuthenticated } = useAuth();

    return (
        <Routes>
            <Route
                path="/login"
                element={
                    isAuthenticated
                        ? <Navigate to="/projects" replace />
                        : <Login />
                }
            />

            <Route
                path="/projects"
                element={
                    isAuthenticated
                        ? <Projects />
                        : <Navigate to="/login" replace />
                }
            />

            <Route
                path="/"
                element={
                    <Navigate
                        to={isAuthenticated ? "/projects" : "/login"}
                        replace
                    />
                }
            />

            <Route
                path="*"
                element={<Navigate to="/" replace />}
            />
        </Routes>
    );
}

export default App;