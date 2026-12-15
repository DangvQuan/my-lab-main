import React, { useState } from "react";
import fetchModel from "../../lib/fetchModelData";

export default function LoginRegister({ onLogin }) {
  const [login, setLogin] = useState({ login_name: "", password: "" });
  const [register, setRegister] = useState({
    login_name: "", password: "", verify: "",
    first_name: "", last_name: "", location: "", description: "", occupation: "",
  });
  const [loginError, setLoginError] = useState("");
  const [registerMessage, setRegisterMessage] = useState({ error: false, text: "" });
  const [busy, setBusy] = useState(false);

  const doLogin = async (event) => {
    event.preventDefault();
    setBusy(true);
    setLoginError("");
    try {
      const user = await fetchModel("/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(login),
      });
      onLogin(user);
    } catch (error) {
      setLoginError(error.message);
    } finally {
      setBusy(false);
    }
  };

  const doRegister = async (event) => {
    event.preventDefault();
    if (register.password !== register.verify) {
      setRegisterMessage({ error: true, text: "Mật khẩu xác nhận không khớp." });
      return;
    }
    setBusy(true);
    try {
      await fetchModel("/user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(register),
      });
      setRegisterMessage({ error: false, text: "Đăng ký thành công! Bạn có thể đăng nhập ngay." });
      setRegister({
        login_name: "", password: "", verify: "",
        first_name: "", last_name: "", location: "", description: "", occupation: "",
      });
    } catch (error) {
      setRegisterMessage({ error: true, text: error.message });
    } finally {
      setBusy(false);
    }
  };

  const loginField = (name, placeholder) => (
    <input
      name={name} placeholder={placeholder} required
      type={name === "password" ? "password" : "text"}
      value={login[name]}
      onChange={({ target }) => setLogin({ ...login, [target.name]: target.value })}
    />
  );

  const registerField = (name, placeholder, type = "text") => (
    <input
      name={name} placeholder={placeholder} type={type}
      value={register[name]}
      onChange={({ target }) => setRegister({ ...register, [target.name]: target.value })}
    />
  );

  return (
    <div className="auth">
      <form className="card" onSubmit={doLogin}>
        <h1>Đăng nhập</h1>
        {loginError && <p role="alert">{loginError}</p>}
        {loginField("login_name", "Tên đăng nhập")}
        {loginField("password", "Mật khẩu")}
        <button className="button" disabled={busy}>Đăng nhập</button>
      </form>

      <form className="card" onSubmit={doRegister}>
        <h1>Đăng ký</h1>
        {registerMessage.text && <p role={registerMessage.error ? "alert" : "status"}>{registerMessage.text}</p>}
        {registerField("login_name", "Tên đăng nhập *")}
        {registerField("first_name", "Tên *")}
        {registerField("last_name", "Họ *")}
        {registerField("password", "Mật khẩu *", "password")}
        {registerField("verify", "Nhập lại mật khẩu *", "password")}
        {registerField("location", "Nơi ở")}
        {registerField("description", "Giới thiệu")}
        {registerField("occupation", "Nghề nghiệp")}
        <button className="button" disabled={busy}>Register Me</button>
      </form>
    </div>
  );
}
