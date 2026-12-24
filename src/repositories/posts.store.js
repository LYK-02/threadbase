const posts = [];
let nextId = 1;

export function create({ title, body, tags = [] }) {
  const now = new Date().toISOString();
  const post = {
    id: nextId++,
    title,
    body,
    tags,
    score: 0,
    createdAt: now,
    updatedAt: now,
  };
  posts.push(post);
  return post;
}

export function findById(id) {
  const post = posts.find((p) => p.id === id);
  return post ?? null;
}

export function getAll({ sort = "new", limit } = {}) {
  const result = [...posts];
  if (sort === "top") {
    result.sort((a, b) => b.score - a.score);
  } else {
    result.sort((a, b) => b.id - a.id);
  }

  if (limit !== undefined) {
    return result.slice(0, limit);
  }

  return result;
}

export function getTrending(limit = 10) {
  return getAll({ sort: "top", limit });
}

export function replace(id, { title, body, tags = [] }) {
  const post = findById(id);
  if (!post) {
    return null;
  }
  post.title = title;
  post.body = body;
  post.tags = tags;
  post.updatedAt = new Date().toISOString();

  return post;
}

export function update(id, changes) {
  const post = findById(id);
  if (!post) return null;
  post.title = changes.title !== undefined ? changes.title : post.title;
  post.body = changes.body !== undefined ? changes.body : post.body;
  post.tags = changes.tags !== undefined ? changes.tags : post.tags;

  post.updatedAt = new Date().toISOString();
  return post;
}

export function remove(id) {
  const index = posts.findIndex((p) => p.id === id);
  if (index === -1) return false;
  posts.splice(index, 1);

  return true;
}
