import { FaEnvelope, FaLock, FaEye, FaEyeSlash } from "react-icons/fa";
import { NavLink, useNavigate } from "react-router-dom";
import { useForm, type FieldValues } from "react-hook-form";
import { toast } from "react-toastify";
import { useState } from "react";
import apiClient from "../../apiClient/apiClient";

const LoginForm = () => {
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm();

  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const onSubmit = async (data: FieldValues) => {
    try {
      const res = await apiClient.post("/auth/login", {
        email: data.email,
        password: data.password,
      });

      const { access_token, user } = res.data;

      // 🔐 Save token
      localStorage.setItem("token", access_token);

      // 🔐 Save user (optional but useful)
      localStorage.setItem("user", JSON.stringify(user));

      // 🔐 Save roles if exist
      if (user?.roles) {
        localStorage.setItem("roles", JSON.stringify(user.roles));
      }

      toast.success("Successfully signed in 🎉");
      navigate("/", { replace: true });

    } catch (error: any) {
      console.error(error);

      const status = error?.response?.status;

      if (status === 401) {
        toast.error("Email yoki parol noto‘g‘ri");
      } else if (status === 404) {
        toast.error("Foydalanuvchi topilmadi");
      } else {
        toast.error("Kirishda xatolik yuz berdi");
      }
    }
  };

  return (
    <div className="login d-flex justify-content-center align-items-center min-vh-100">
      <div className="login-card p-4 shadow rounded" style={{ width: 400 }}>
        <h3 className="text-center mb-4">Sign In</h3>

        <form onSubmit={handleSubmit(onSubmit)}>
          {/* Email */}
          <div className="mb-3">
            <label className="form-label">Email</label>
            <div className="input-group">
              <span className="input-group-text">
                <FaEnvelope />
              </span>
              <input
                type="email"
                className="form-control"
                placeholder="email@example.com"
                {...register("email", { required: true })}
              />
            </div>
          </div>

          {/* Password */}
          <div className="mb-3">
            <label className="form-label">Password</label>
            <div className="input-group">
              <span className="input-group-text">
                <FaLock />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                className="form-control"
                placeholder="********"
                {...register("password", { required: true })}
              />
              <span
                className="input-group-text"
                style={{ cursor: "pointer" }}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </span>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="btn btn-primary w-100"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Signing in..." : "Sign In"}
          </button>
        </form>

        {/* Links */}
        <div className="text-center mt-3">
          <small>
            Don’t have an account?{" "}
            <NavLink to="/register">Register</NavLink>
          </small>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;