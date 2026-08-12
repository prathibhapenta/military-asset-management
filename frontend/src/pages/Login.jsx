import { useState } from "react";
import { Shield, Lock, User } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../services/api.js";

import "../App.css"
import "../styles/login.css"

const Login = () => {
  const navigate = useNavigate();

  const { login } = useAuth();

  const [form, setForm] = useState({
    username: "",
    password: ""
  });

  const [error, setError] = useState("");

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const data = await apiRequest(
        "/auth/login",
        {
          method: "POST",
          body: JSON.stringify(form)
        }
      );

      login(
        data.token,
        data.user
      );

      navigate("/dashboard");

    } catch (error) {
      setError(error.message);

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">

      <div className="login-card">

        {/* Logo */}

        <div className="login-logo">
          <Shield size={32} />
        </div>


        {/* Heading */}

        <h1>
          Military Asset Management
        </h1>

        <p>
          Secure Management Portal
        </p>


        {/* Error */}

        {error && (
          <div className="login-error">
            {error}
          </div>
        )}


        {/* Form */}

        <form
          onSubmit={handleSubmit}
          className="login-form"
        >

          {/* Username */}

          <div className="form-group">

            <label htmlFor="username">
              Username
            </label>

            <div className="input-wrapper">

              <User
                size={18}
                className="input-icon"
              />

              <input
                id="username"
                type="text"
                name="username"
                value={form.username}
                onChange={handleChange}
                placeholder="Enter username"
                autoComplete="username"
                required
              />

            </div>

          </div>


          {/* Password */}

          <div className="form-group">

            <label htmlFor="password">
              Password
            </label>

            <div className="input-wrapper">

              <Lock
                size={18}
                className="input-icon"
              />

              <input
                id="password"
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter password"
                autoComplete="current-password"
                required
              />

            </div>

          </div>


          {/* Submit */}

          <button
            type="submit"
            className="primary-button"
            disabled={loading}
          >
            {loading
              ? "Signing in..."
              : "Sign In"}
          </button>

        </form>

      </div>

    </div>
  );
};

export default Login;