import { useState } from "react";
import { X } from "lucide-react";

import "./AuthModal.css";

function AuthModal({ mode, onClose, onSwitch, onLogin }) {

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const isSignup = mode === "signup";

    const handleSubmit = async (e) => {

        e.preventDefault();

        setLoading(true);
        setError("");
        setMessage("");

        try {

            const response = await fetch(
                `/api/auth/${mode}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify({
                        name,
                        email,
                        password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            if (isSignup) {
                setMessage("Account created. You can now login.");
            } else {
                onLogin(data.user);
                onClose();
            }

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay">

            <div className="auth-modal"
                role="dialog"
                aria-modal="true"
                aria-label={isSignup ? "Create Account" : "Login"}
            >

                <button
                    className="close-modal"
                    aria-label="Close form"
                    onClick={onClose}
                >
                    <X />
                </button>

                <h2>{isSignup ? "Create Account" : "Welcome Back"}</h2>

                <p>
                    {isSignup
                        ? "Sign up to ShopSphere"
                        : "Login to your ShopSphere account"}
                </p>

                <form onSubmit={handleSubmit}>

                    {isSignup && (
                        <label>
                            Name

                            <input
                                value={name}
                                onChange={e => setName(e.target.value)}
                                required
                            />
                        </label>
                    )}

                    <label>
                        Email

                        <input
                            type="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            required
                        />
                    </label>

                    <label>
                        Password

                        <input
                            type="password"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            minLength={isSignup ? 8 : undefined}
                            required
                        />
                    </label>

                    {error && <p className="auth-error">{error}</p>}

                    {message && <p className="auth-success">{message}</p>}

                    <button className="auth-submit" disabled={loading}>

                        {loading
                            ? "Please wait..."
                            : isSignup ? "Sign Up" : "Login"}

                    </button>

                </form>

                <p className="switch-auth">

                    {isSignup
                        ? "Already have an account?"
                        : "Don't have an account?"}

                    <button
                        onClick={() =>
                            onSwitch(isSignup ? "login" : "signup")
                        }
                    >
                        {isSignup ? "Login" : "Sign Up"}
                    </button>

                </p>

            </div>

        </div>
    );
}

export default AuthModal;