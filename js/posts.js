import { auth, db } from "./firebase-config.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import {
  collection, addDoc, deleteDoc, doc,
  onSnapshot, query, where, serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

// Change this if the teacher account is a different Gmail
const TEACHER_EMAIL = "apostledegreecollegenowshera@gmail.com";

const root = document.getElementById("feed");

if (root) {
  const section = root.dataset.section;
  const dateLabel = root.dataset.dateLabel || "";

  const panel = document.getElementById("teacher-panel");
  const list = document.getElementById("feed-list");

  let currentUser = null;
  let posts = [];
  let panelBuilt = false;

  function isTeacher() {
    return currentUser && currentUser.email === TEACHER_EMAIL;
  }

  function formatDate(iso) {
    if (!iso) return "";
    const d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString(undefined, {
      year: "numeric", month: "long", day: "numeric"
    });
  }

  function buildPanel() {
    if (panelBuilt) return;
    panelBuilt = true;

    const heading = document.createElement("strong");
    heading.textContent = "Teacher panel: add a new post";
    panel.appendChild(heading);

    const title = document.createElement("input");
    title.type = "text";
    title.id = "post-title";
    title.maxLength = 150;
    title.placeholder = "Title";
    panel.appendChild(title);

    const body = document.createElement("textarea");
    body.id = "post-body";
    body.rows = 5;
    body.maxLength = 5000;
    body.placeholder = "Write the details here";
    panel.appendChild(body);

    let dateInput = null;
    if (dateLabel) {
      const label = document.createElement("label");
      label.textContent = dateLabel + " (optional)";
      label.htmlFor = "post-date";
      panel.appendChild(label);

      dateInput = document.createElement("input");
      dateInput.type = "date";
      dateInput.id = "post-date";
      panel.appendChild(dateInput);
    }

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "auth-btn";
    btn.textContent = "Post";
    btn.addEventListener("click", async () => {
      const t = title.value.trim();
      if (!t) {
        alert("Please write a title.");
        return;
      }
      btn.disabled = true;
      try {
        await addDoc(collection(db, "content"), {
          section: section,
          title: t,
          body: body.value.trim(),
          dueDate: dateInput ? dateInput.value : "",
          createdAt: serverTimestamp()
        });
        title.value = "";
        body.value = "";
        if (dateInput) dateInput.value = "";
      } catch (error) {
        alert("Could not post: " + error.message);
      }
      btn.disabled = false;
    });
    panel.appendChild(btn);
  }

  function renderPosts() {
    list.textContent = "";

    if (posts.length === 0) {
      const empty = document.createElement("p");
      empty.className = "hint";
      empty.textContent = "Nothing has been posted here yet.";
      list.appendChild(empty);
      return;
    }

    posts.forEach((p) => {
      const card = document.createElement("div");
      card.className = "card";

      const title = document.createElement("strong");
      title.textContent = p.title;
      card.appendChild(title);

      const meta = document.createElement("p");
      meta.className = "post-meta";
      let text = "Posted: " + p.posted;
      if (p.dueDate && dateLabel) {
        text += " | " + dateLabel + ": " + formatDate(p.dueDate);
      }
      meta.textContent = text;
      card.appendChild(meta);

      if (p.body) {
        const body = document.createElement("p");
        body.className = "post-body";
        body.textContent = p.body;
        card.appendChild(body);
      }

      if (isTeacher()) {
        const del = document.createElement("button");
        del.type = "button";
        del.className = "comment-delete";
        del.textContent = "Delete this post";
        del.addEventListener("click", async () => {
          if (!confirm("Delete this post for everyone?")) return;
          try {
            await deleteDoc(doc(db, "content", p.id));
          } catch (error) {
            alert("Could not delete: " + error.message);
          }
        });
        card.appendChild(del);
      }

      list.appendChild(card);
    });
  }

  function renderAuth() {
    if (isTeacher()) {
      buildPanel();
      panel.style.display = "block";
    } else {
      panel.style.display = "none";
    }
    renderPosts();
  }

  // Live updates: new posts appear for everyone without refreshing
  const q = query(collection(db, "content"), where("section", "==", section));
  onSnapshot(q, (snap) => {
    posts = snap.docs.map((d) => {
      const data = d.data({ serverTimestamps: "estimate" });
      const when = data.createdAt ? data.createdAt.toDate() : new Date();
      return {
        id: d.id,
        title: data.title,
        body: data.body,
        dueDate: data.dueDate,
        when: when.getTime(),
        posted: when.toLocaleDateString(undefined, {
          year: "numeric", month: "long", day: "numeric"
        })
      };
    });
    posts.sort((a, b) => b.when - a.when);
    renderPosts();
  });

  onAuthStateChanged(auth, (user) => {
    currentUser = user;
    renderAuth();
  });
}
