import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import {
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithRedirect,
  signOut,
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getFirestore,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

const OWNER_EMAIL = "gogo1667@gmail.com";
const MAX_NAME_LENGTH = 80;
const MAX_COMMENT_LENGTH = 500;
const NAME_STORAGE_KEY = "kent-comment-name";

const firebaseConfig = {
  apiKey: "AIzaSyAcRQaGIbI9scz0mRf_DVCzTgBW8yLqLe4",
  authDomain: "kentisnotgay.firebaseapp.com",
  projectId: "kentisnotgay",
  storageBucket: "kentisnotgay.firebasestorage.app",
  messagingSenderId: "375200998105",
  appId: "1:375200998105:web:3f35bc42190c94de9ad4c8",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const commentsQuery = query(collection(db, "comments"), orderBy("createdAt", "desc"));

const commentForm = document.getElementById("comment-form");
const commentName = document.getElementById("comment-name");
const commentText = document.getElementById("comment-text");
const commentStatus = document.getElementById("comment-status");
const commentList = document.getElementById("comment-list");
const commentEmpty = document.getElementById("comment-empty");
const ownerSignInButton = document.getElementById("owner-sign-in");
const ownerSignOutButton = document.getElementById("owner-sign-out");

function setStatus(message, isError = false) {
  commentStatus.textContent = message;
  commentStatus.classList.toggle("error", isError);
}

function isOwner(user) {
  return Boolean(user?.emailVerified && user.email === OWNER_EMAIL);
}

function formatTime(value) {
  if (!value?.toDate) return "Just now";
  return value.toDate().toLocaleString();
}

function renderComments(snapshot, user) {
  commentList.replaceChildren();
  const comments = snapshot.docs;
  commentEmpty.hidden = comments.length > 0;

  comments.forEach((commentDoc) => {
    const data = commentDoc.data();
    const item = document.createElement("li");
    item.className = "comment-card";

    const header = document.createElement("div");
    header.className = "comment-meta";

    const name = document.createElement("strong");
    name.textContent = data.name || "Anonymous";

    const time = document.createElement("time");
    time.textContent = formatTime(data.createdAt);

    header.append(name, time);

    const text = document.createElement("p");
    text.textContent = data.text || "";

    item.append(header, text);

    if (isOwner(user)) {
      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "btn ghost comment-delete";
      deleteButton.textContent = "Delete";
      deleteButton.addEventListener("click", async () => {
        try {
          await deleteDoc(doc(db, "comments", commentDoc.id));
          setStatus("Comment deleted.");
        } catch {
          setStatus("Could not delete that comment.", true);
        }
      });
      item.append(deleteButton);
    }

    commentList.append(item);
  });
}

commentName.value = localStorage.getItem(NAME_STORAGE_KEY) || "";

commentForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const name = commentName.value.trim();
  const text = commentText.value.trim();

  if (!name) {
    setStatus("Enter a name first.", true);
    return;
  }
  if (!text) {
    setStatus("Write a comment first.", true);
    return;
  }
  if (name.length > MAX_NAME_LENGTH) {
    setStatus("Keep names under 80 characters.", true);
    return;
  }
  if (text.length > MAX_COMMENT_LENGTH) {
    setStatus("Keep comments under 500 characters.", true);
    return;
  }

  try {
    await addDoc(collection(db, "comments"), {
      name,
      text,
      createdAt: serverTimestamp(),
    });
    localStorage.setItem(NAME_STORAGE_KEY, name);
    commentText.value = "";
    setStatus("Comment posted.");
  } catch {
    setStatus("Could not post that comment.", true);
  }
});

ownerSignInButton?.addEventListener("click", async () => {
  try {
    await signInWithRedirect(auth, new GoogleAuthProvider());
  } catch {
    setStatus("Owner sign-in failed. Try again.", true);
  }
});

ownerSignOutButton?.addEventListener("click", async () => {
  await signOut(auth);
  setStatus("Owner signed out.");
});

getRedirectResult(auth).catch(() => {
  setStatus("Owner sign-in failed. Try again.", true);
});

let latestSnapshot = null;

onAuthStateChanged(auth, (user) => {
  const owner = isOwner(user);
  ownerSignInButton.hidden = owner;
  ownerSignOutButton.hidden = !owner;
  if (latestSnapshot) {
    renderComments(latestSnapshot, user);
  }
});

onSnapshot(
  commentsQuery,
  (snapshot) => {
    latestSnapshot = snapshot;
    renderComments(snapshot, auth.currentUser);
  },
  () => setStatus("Comments could not be loaded.", true)
);
