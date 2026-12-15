import React, { useState } from "react";
import useModel from "../../lib/useModel";
import fetchModel, { backendUrl } from "../../lib/fetchModelData";

export default function UserPhotos({ userId, photoId }) {
  const { data: photos, error, refetch } = useModel(`/photosOfUser/${userId}`);
  const [draft, setDraft] = useState({});
  const [busyPhoto, setBusyPhoto] = useState(null);
  if (error) return <p role="alert">{error.message}</p>;
  if (!photos) return <p role="status">Đang tải ảnh…</p>;
  const visible = photoId ? photos.filter((photo) => photo._id === photoId) : photos;

  const addComment = async (photo) => {
    const text = (draft[photo._id] || "").trim();
    if (!text) return;
    setBusyPhoto(photo._id);
    try {
      await fetchModel(`/commentsOfPhoto/${photo._id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ comment: text }),
      });
      setDraft({ ...draft, [photo._id]: "" });
      refetch();
    } catch (commentError) {
      alert(commentError.message);
    } finally {
      setBusyPhoto(null);
    }
  };

  return (
    <section>
      <a href={photoId ? `#/photos/${userId}` : `#/users/${userId}`}>{photoId ? "← Tất cả ảnh" : "← Hồ sơ"}</a>
      <h1>{photoId ? "Chi tiết ảnh" : `${photos.length} ảnh`}</h1>
      {!visible.length && <p>{photoId ? "Không tìm thấy ảnh." : "Chưa có ảnh."}</p>}
      {visible.map((photo) => (
        <article className="card photo" key={photo._id}>
          <img src={backendUrl(`/images/${encodeURIComponent(photo.file_name)}`)} alt={photo.file_name} loading="lazy" />
          <p className="muted">{new Date(photo.date_time).toLocaleString("vi-VN")}</p>
          <h2>Bình luận ({photo.comments.length})</h2>
          {photo.comments.map(({ _id, comment, date_time, user }) => (
            <div key={_id} className="comment">
              {user ? <a href={`#/users/${user._id}`}>{user.first_name} {user.last_name}</a> : "Người dùng không còn tồn tại"}
              <p>{comment}</p>
              <small className="muted">{new Date(date_time).toLocaleString("vi-VN")}</small>
            </div>
          ))}
          <div className="comment-form">
            <input
              placeholder="Viết bình luận…"
              value={draft[photo._id] || ""}
              onChange={({ target }) => setDraft({ ...draft, [photo._id]: target.value })}
              onKeyDown={({ key }) => key === "Enter" && addComment(photo)}
            />
            <button className="button" disabled={busyPhoto === photo._id || !(draft[photo._id] || "").trim()} onClick={() => addComment(photo)}>Gửi</button>
          </div>
        </article>
      ))}
    </section>
  );
}
