const assert = require("node:assert/strict");
const { once } = require("node:events");
const { test } = require("node:test");
const app = require("../index");
const User = require("../db/userModel");
const Photo = require("../db/photoModel");

const owner = "000000000000000000000001";
const author = "000000000000000000000002";
const missing = "000000000000000000000003";
const people = [
  { _id: owner, first_name: "Rey", last_name: "Kenobi", location: "D'Qar", description: "Excited!", occupation: "Rebel" },
  { _id: author, first_name: "Ellen", last_name: "Ripley" },
];
const photo = {
  _id: "photo", user_id: owner, file_name: "kenobi1.jpg", date_time: new Date(0),
  comments: [{ _id: "comment", user_id: author, comment: "Nice!", date_time: new Date(1) }],
};

function query(data) {
  return {
    sort() { return this; },
    select(fields) {
      const project = (entry) => entry && Object.fromEntries(fields.split(" ")
        .filter((key) => Object.hasOwn(entry, key)).map((key) => [key, entry[key]]));
      return { sort: () => ({ lean: async () => data.map(project) }),
        lean: async () => Array.isArray(data) ? data.map(project) : project(data) };
    },
  };
}

test("Lab 2 HTTP routes with stubbed MongoDB queries", async (t) => {
  t.mock.method(User, "find", (filter) => query(filter ? people.filter(({ _id }) => filter._id.$in.includes(_id)) : people));
  t.mock.method(User, "findById", (id) => query(people.find(({ _id }) => _id === id)));
  t.mock.method(User, "exists", async ({ _id }) => people.some((person) => person._id === _id));
  t.mock.method(Photo, "find", (filter) => query(filter.user_id === owner || filter["comments.user_id"] === author ? [photo] : []));
  t.mock.method(Photo, "aggregate", async (pipeline) => pipeline.length === 1
    ? [{ _id: owner, count: 1 }] : [{ _id: author, count: 1 }]);

  const server = app.listen(0, "127.0.0.1");
  t.after(() => new Promise((resolve) => server.close(resolve)));
  await once(server, "listening");
  const get = (path) => fetch(`http://127.0.0.1:${server.address().port}${path}`);
  async function json(path, status = 200) {
    const response = await get(path);
    assert.equal(response.status, status, path);
    return response.json();
  }

  const list = await json("/user/list");
  assert.deepEqual(Object.keys(list[0]).sort(), ["_id", "first_name", "last_name"]);
  assert.deepEqual(await json(`/user/${owner}`), people[0]);
  const [result] = await json(`/photosOfUser/${owner}`);
  assert.deepEqual(Object.keys(result).sort(), ["_id", "comments", "date_time", "file_name", "user_id"]);
  assert.deepEqual(result.comments[0], {
    _id: "comment", comment: "Nice!", date_time: new Date(1).toISOString(), user: people[1],
  });
  assert.deepEqual(await json(`/photosOfUser/${author}`), []);
  for (const id of ["invalid", missing]) {
    assert.ok((await json(`/user/${id}`, 400)).message);
    assert.ok((await json(`/photosOfUser/${id}`, 400)).message);
  }
  assert.deepEqual(await json("/user/counts"), { photos: { [owner]: 1 }, comments: { [author]: 1 } });
  const { comments } = await json(`/user/${author}/comments`);
  assert.equal(comments[0].comment, "Nice!");
  assert.deepEqual(comments[0].photo, { _id: photo._id, user_id: owner, file_name: photo.file_name });
  const image = await get(`/images/${photo.file_name}`);
  assert.equal(image.status, 200);
  assert.equal(image.headers.get("content-type"), "image/jpeg");
  await image.arrayBuffer();
});
