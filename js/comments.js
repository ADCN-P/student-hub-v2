import { auth, db } from "./firebase-config.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import {
  collection, doc, addDoc, setDoc, deleteDoc,
  onSnapshot, query, orderBy, serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

// Change this if the teacher account is a different Gmail
const TEACHER_EMAIL = "apostledegreecollegenowshera@gmail.com";

const root = document.getElementById("engage");

if (root) {
  const postId = root.dataset.postId;

  const likeBtn = document.getElementById("like-btn");
  const likeCount = document.getElementById("like-count");
  const hint = document.getElementById("engage-hint");
  const form = document.getElementById("comment-form");
  const textBox = document.getElementById("comment-text");
  const postBtn = document.getElementById("comment-post");
  const list = document.getElementById("comment-list");

  const likesRef = collection(db, "posts", postId, "likes");
  const commentsRef = collection(db, "posts", postId, "comments");

  let currentUser = null;
  let likeIds = new Set();
  let comments = [];

  function renderLikes() {
    const n = likeIds.size;
    likeCount.textContent = n === 1 ? "1 like" : n + " likes";
    const liked = currentUser && likeIds.has(currentUser.uid);
    likeBtn.textContent = liked ? "♥ Liked" : "♡ Like";
    likeBtn.classList.toggle("liked", Boolean(liked));
  }

  function renderComments() {
    list.textContent = "";

    if (comments.length === 0) {
      const empty = document.createElement("p");
      empty.className = "hint";
      empty.textContent = "No comments yet. Be the first to ask a question.";
      list.appendChild(empty);
      return;
    }

    comments.forEach((c) => {
      const box = document.createElement("div");
      box.className = "comment";

      const head = document.createElement("div");
      head.className = "comment-head";

      const who = document.createElement("strong");
      who.textContent = c.name;

      const when = document.createElement("span");
      when.className = "comment-time";
      when.textContent = c.time;

      head.appendChild(who);
      head.appendChild(when);

      const body = document.createElement("p");
      body.textContent = c.text;

      box.appendChild(head);
      box.appendChild(body);

      const isOwner = currentUser && currentUser.uid === c.uid;
      const isTeacher = currentUser && currentUser.email === TEACHER_EMAIL;

      if (isOwner || isTeacher) {
        const del = document.createElement("button");
        del.type = "button";
        del.className = "comment-delete";
        del.textContent = "Delete";
        del.addEventListener("click", async () => {
          if (!confirm("Delete this comment?")) return;
          try {
            await deleteDoc(doc(db, "posts", postId, "comments", c.id));
          } catch (error) {
            alert("Could not delete: " + error.message);
          }
        });
        box.appendChild(del);
      }

      list.appendChild(box);
    });
  }

  function renderAuth() {
    if (currentUser) {
      hint.textContent = "";
      form.style.display = "block";
    } else {
      hint.textContent = "Sign in with Google (top right) to like or comment.";
      form.style.display = "none";
    }
    renderLikes();
    renderComments();
  }

  // Live updates: the page changes when anyone likes or comments
  onSnapshot(likesRef, (snap) => {
    likeIds = new Set(snap.docs.map((d) => d.id));
    renderLikes();
  });

  onSnapshot(query(commentsRef, orderBy("createdAt", "desc")), (snap) => {
    comments = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        uid: data.uid,
        name: data.name,
        text: data.text,
        time: data.createdAt
          ? data.createdAt.toDate().toLocaleString()
          : "Just now"
      };
    });
    renderComments();
  });

  onAuthStateChanged(auth, (user) => {
    currentUser = user;
    renderAuth();
  });

  likeBtn.addEventListener("click", async () => {
    if (!currentUser) {
      alert("Please sign in with Google to like this note.");
      return;
    }
    const ref = doc(db, "posts", postId, "likes", currentUser.uid);
    try {
      if (likeIds.has(currentUser.uid)) {
        await deleteDoc(ref);
      } else {
        await setDoc(ref, { createdAt: serverTimestamp() });
      }
    } catch (error) {
      alert("Could not update your like: " + error.message);
    }
  });

  postBtn.addEventListener("click", async () => {
    if (!currentUser) return;
    const text = textBox.value.trim();
    if (!text) return;

    postBtn.disabled = true;
    try {
      await addDoc(commentsRef, {
        uid: currentUser.uid,
        name: (currentUser.displayName || "Student").slice(0, 100),
        text: text.slice(0, 500),
        createdAt: serverTimestamp()
      });
      textBox.value = "";
    } catch (error) {
      alert("Could not post your comment: " + error.message);
    }
    postBtn.disabled = false;
  });
}