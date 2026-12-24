let comments = [];
let nextId = 1;

export function create({ postId, body, parentId = null }) {
  const now = new Date().toISOString();

  const comment = {
    id: nextId++,
    postId,
    parentId,
    body,
    createdAt: now,
    updatedAt: now,
  };
  comments.push(comment);
  return comment;
}

export function findByPostId(postId){
    return comments.filter((c) => c.postId === postId);

}

export function findById(id){
    const comment = comments.find(c  => c.id ===id)
    return comment ?? null;

}

export function removeByPostId(postId) {
  const before = comments.length;
  comments = comments.filter((c) => c.postId !== postId);
  return before - comments.length;
}




