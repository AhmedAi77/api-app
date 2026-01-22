document.addEventListener("DOMContentLoaded", () => {
  const fetchBtn = document.getElementById("fetchBtn");
  const loading = document.getElementById("loading");
  const postsContainer = document.getElementById("postsContainer");

  const postForm = document.getElementById("postForm");
  const titleInput = document.getElementById("titleInput");
  const bodyInput = document.getElementById("bodyInput");

  const API_URL = "https://jsonplaceholder.typicode.com/posts";

  // ------------------------
  // Save posts to localStorage
  // ------------------------
  function saveToLocal(posts) {
    localStorage.setItem("posts", JSON.stringify(posts));
  }

  // ------------------------
  // Load posts from localStorage-
  // ------------------------
  function loadFromLocal() {
    const posts = localStorage.getItem("posts");
    return posts ? JSON.parse(posts) : null;
  }

  // ------------------------
  // Render a single post
  // ------------------------
  function renderPost(post) {
    const div = document.createElement("div");
    div.className = "post";
    div.dataset.id = post.id;

    div.innerHTML = `
      <h3>${post.title}</h3>
      <p>${post.body}</p>
      <div class="actions">
        <button class="edit-btn">Edit</button>
        <button class="delete-btn">Delete</button>
      </div>
    `;

    postsContainer.appendChild(div);
  }

  // ------------------------
  // Render multiple posts
  // ------------------------
  function renderPosts(posts) {
    postsContainer.innerHTML = "";
    posts.forEach(renderPost);
  }

  // ------------------------
  // Fetch posts
  // ------------------------
  async function fetchPosts() {
 
    try {
      loading.classList.remove("hidden");
      postsContainer.innerHTML = "";

      const response = await fetch(API_URL);
      if (!response.ok) throw new Error("Failed to fetch posts");

      const posts = await response.json();
      const first10 = posts.slice(0, 10);

      renderPosts(first10);
      saveToLocal(first10); // save first fetch locally

    } catch (error) {
      alert(error.message);
    } finally {   // always hide loading
      loading.classList.add("hidden");
    }
  }

  fetchBtn.addEventListener("click", fetchPosts);

  // ------------------------
  // Add new post
  // ------------------------
  postForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const newPost = {
      id: Date.now(), // use timestamp as local ID
      title: titleInput.value,
      body: bodyInput.value,
      userId: 1
    };

    try {
      // Save locally (no real POST needed)
      const posts = loadFromLocal() || [];
      posts.unshift(newPost); // add new post at top
      saveToLocal(posts);

      renderPost(newPost); // render immediately

      titleInput.value = "";
      bodyInput.value = "";

    } catch (error) {
      alert(error.message);
    }
  });

  // ------------------------
  // Edit & Delete buttons
  // ------------------------
  postsContainer.addEventListener("click", async (e) => {
    const postDiv = e.target.closest(".post");
    if (!postDiv) return;
    const postId = postDiv.dataset.id;

    let posts = loadFromLocal() || [];

    // ---- EDIT ----
    if (e.target.classList.contains("edit-btn")) {
      const oldTitle = postDiv.querySelector("h3").textContent;
      const oldBody = postDiv.querySelector("p").textContent;

      const newTitle = prompt("Edit title:", oldTitle);
      if (newTitle === null) return;

      const newBody = prompt("Edit body:", oldBody);
      if (newBody === null) return;

      // Update localStorage
      posts = posts.map(p => {
        if (p.id == postId) return { ...p, title: newTitle, body: newBody };
        return p;
      });
      saveToLocal(posts);

      // Update DOM
      postDiv.querySelector("h3").textContent = newTitle;
      postDiv.querySelector("p").textContent = newBody;
    }

    // ---- DELETE ----
    if (e.target.classList.contains("delete-btn")) {
      posts = posts.filter(p => p.id != postId);
      saveToLocal(posts);

      postDiv.remove();
    }
  });

  // ------------------------
  // Load posts on page load
  // ------------------------
  const localPosts = loadFromLocal();
  if (localPosts) renderPosts(localPosts);
});
