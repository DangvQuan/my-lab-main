import React from "react";
import useModel from "../../lib/useModel";

export function useUsers() {
  return useModel("/user/list");
}

export default function UserList({ selectedId, view, users, error, counts, countError, directory, loggedIn }) {
  const Panel = directory ? "section" : "nav";
  const Heading = directory ? "h1" : "h2";
  const effectiveError = loggedIn ? error : null;
  return (
    <Panel className="users" aria-label={directory ? undefined : "Danh sách người dùng"}>
      <Heading>Người dùng</Heading>
      {!loggedIn && <p>Vui lòng đăng nhập để xem danh sách người dùng.</p>}
      {effectiveError && <p role="alert">{effectiveError.message}</p>}
      {loggedIn && !users && !effectiveError && <p role="status">Đang tải…</p>}
      {users?.length === 0 && <p>Chưa có người dùng. Hãy nạp dữ liệu mẫu.</p>}
      {countError && <p role="alert">Không tải được số lượt ảnh và bình luận.</p>}
      <ul>
        {users?.map(({ _id, first_name, last_name }) => {
          const name = `${first_name} ${last_name}`;
          return (
            <li key={_id} className={_id === selectedId ? "selected" : ""}>
              <a className="name" aria-current={_id === selectedId && view === "users" ? "page" : undefined} href={`#/users/${_id}`}>{name}</a>
              {counts && <>
                <a className="badge green" href={`#/photos/${_id}`} aria-label={`Ảnh của ${name}: ${counts.photos[_id] ?? 0}`} title="Số ảnh">{counts.photos[_id] ?? 0}</a>
                <a className="badge red" href={`#/comments/${_id}`} aria-label={`Bình luận của ${name}: ${counts.comments[_id] ?? 0}`} title="Số bình luận">{counts.comments[_id] ?? 0}</a>
              </>}
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
