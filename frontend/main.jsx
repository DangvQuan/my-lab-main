import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import UserList, { useUsers } from "./components/UserList";
import UserDetail from "./components/UserDetail";
import UserPhotos from "./components/UserPhotos";
import UserComments from "./components/UserComments";
import LoginRegister from "./components/LoginRegister";
import useModel from "./lib/useModel";
import fetchModel, { backendUrl } from "./lib/fetchModelData";
import "./style.css";

function App() {
  const [hash, setHash] = useState(window.location.hash);
  const [user, setUser] = useState(null);
  const [uploadBusy, setUploadBusy] = useState(false);
  const fileInput = useRef(null);
  const content = useRef(null);
  const { data: users, error } = useUsers();
  const { data: counts, error: countError } = useModel("/user/counts");

  useEffect(() => {
    const update = () => {
      setHash(window.location.hash);
      content.current?.scrollTo(0, 0);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);

  const [view, id, photoId] = hash.replace(/^#\/?/, "").split("/");
  const loggedIn = Boolean(user);
  // Deep links redirect to LoginRegister when nobody is logged in.
  const target = loggedIn && (view || id) ? { view, id, photoId } : { view: "", id: "", photoId: "" };
  const userId = encodeURIComponent(target.id || "");
  const selected = users?.find((entry) => entry._id === target.id);
  const name = selected ? `${selected.first_name} ${selected.last_name}` : "";
  let title = "Photo Share";
  if (target.id && target.view === "users") title = name || "Hồ sơ người dùng";
  if (target.id && target.view === "photos") title = name ? `Ảnh của ${name}` : "Ảnh người dùng";
  if (target.id && target.view === "comments") title = name ? `Bình luận của ${name}` : "Bình luận";
  const listProps = {
    selectedId: target.id, view: target.view, users, error, counts, countError, loggedIn,
  };

  const logout = async () => {
    await fetchModel("/admin/logout", { method: "POST" }).catch(() => {});
    setUser(null);
  };

  const uploadPhoto = async ({ target: { files } }) => {
    if (!files[0]) return;
    setUploadBusy(true);
    const body = new FormData();
    body.append("file", files[0]);
    try {
      await fetchModel("/photos/new", { method: "POST", body });
      window.location.hash = `#/photos/${user._id}`;
      setHash(window.location.hash);
    } catch (error) {
      alert(error.message);
    } finally {
      setUploadBusy(false);
      fileInput.current.value = "";
    }
  };

  return (
    <>
      <header className="topbar">
        <a href="#/users">Đặng Văn Quân</a><span>{title}</span>
        {loggedIn && (
          <span className="auth-actions">
            <button onClick={() => fileInput.current.click()} disabled={uploadBusy}>
              {uploadBusy ? "Đang tải…" : "Add Photo"}
            </button>
            <input ref={fileInput} type="file" accept="image/*" hidden onChange={uploadPhoto} />
            <span>Hi {user.first_name}</span>
            <button onClick={logout}>Logout</button>
          </span>
        )}
        {!loggedIn && <span>Please Login</span>}
      </header>
      <div className="layout">
        <aside className="panel sidebar"><UserList {...listProps} /></aside>
        <main className="panel" ref={content}>
          {!loggedIn ? <LoginRegister onLogin={setUser} /> :
            target.view === "users" && target.id ? <UserDetail userId={userId} /> :
            target.view === "photos" && target.id ? <UserPhotos userId={userId} photoId={target.photoId} /> :
            target.view === "comments" && target.id ? <UserComments userId={userId} /> :
            <UserList {...listProps} directory />}
        </main>
      </div>
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
