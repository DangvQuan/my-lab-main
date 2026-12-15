import React from "react";
import useModel from "../../lib/useModel";

export default function UserDetail({ userId }) {
  const { data: user, error } = useModel(`/user/${userId}`);
  if (error) return <p role="alert">{error.message}</p>;
  if (!user) return <p role="status">Đang tải hồ sơ…</p>;
  return (
    <section className="card profile">
      <div className="profile-heading">
        <span className="avatar" aria-hidden="true">{user.first_name?.charAt(0)}</span>
        <div>
          <h1>{user.first_name} {user.last_name}</h1>
          <p className="muted">{user.occupation}</p>
        </div>
      </div>
      <dl>
        <dt>Nơi ở</dt><dd>{user.location}</dd>
        <dt>Giới thiệu</dt><dd>{user.description}</dd>
      </dl>
      <div className="profile-actions">
        <a className="button" href={`#/photos/${userId}`}>Xem ảnh của {user.first_name}</a>
        <a href={`#/comments/${userId}`}>Xem bình luận</a>
      </div>
    </section>
  );
}
