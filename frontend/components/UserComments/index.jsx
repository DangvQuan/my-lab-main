import React from "react";
import useModel from "../../lib/useModel";
import { backendUrl } from "../../lib/fetchModelData";

export default function UserComments({ userId }) {
  const { data, error } = useModel(`/user/${userId}/comments`);
  if (error) return <p role="alert">{error.message}</p>;
  if (!data) return <p role="status">Đang tải bình luận…</p>;
  const { user, comments } = data;
  return (
    <section>
      <a href={`#/users/${userId}`}>← Hồ sơ</a>
      <h1>Bình luận của {user.first_name} {user.last_name}</h1>
      {!comments.length && <p>Chưa có bình luận.</p>}
      <ul className="comment-list">
        {comments.map(({ _id, comment, photo }) => (
          <li key={_id}>
            <a className="card comment-link" href={`#/photos/${photo.user_id}/${photo._id}`}>
              <img src={backendUrl(`/images/${encodeURIComponent(photo.file_name)}`)} alt="" width="80" height="64" loading="lazy" />
              <span>{comment}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
