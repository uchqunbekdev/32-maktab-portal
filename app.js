```javascript
// 32-MAKTAB PORTALI — SUPABASE

const MAX_FILE_SIZE = 100 * 1024 * 1024;
const BUCKET = "school-media";

// Administrator tizimga kirishi
async function adminLogin() {
  const email = document.getElementById("admin-email").value;
  const password = document.getElementById("admin-password").value;
  const status = document.getElementById("admin-status");

  if (!email || !password) {
    status.textContent = "Email va parolni kiriting.";
    return;
  }

  status.textContent = "Tekshirilmoqda...";

  const { data, error } =
    await supabaseClient.auth.signInWithPassword({
      email,
      password
    });

  if (error) {
    status.textContent = "Kirish amalga oshmadi: " + error.message;
    return;
  }

  document.getElementById("upload-area").hidden = false;
  status.textContent = "Muvaffaqiyatli kirdingiz!";
}

// Administrator chiqishi
async function adminLogout() {
  await supabaseClient.auth.signOut();
  document.getElementById("upload-area").hidden = true;
  document.getElementById("admin-status").textContent =
    "Tizimdan chiqdingiz.";
}

// Yangilik, rasm yoki video yuklash
async function uploadPost() {
  const title = document.getElementById("post-title").value.trim();
  const type = document.getElementById("post-type").value;
  const file = document.getElementById("media-file").files[0];
  const status = document.getElementById("upload-status");

  if (!title || !file) {
    status.textContent = "Sarlavha va faylni tanlang.";
    return;
  }

  if (file.size > MAX_FILE_SIZE) {
    status.textContent = "Fayl 100 MB dan katta bo‘lmasligi kerak.";
    return;
  }

  const { data: sessionData } =
    await supabaseClient.auth.getSession();

  if (!sessionData.session) {
    status.textContent = "Avval administrator sifatida kiring.";
    return;
  }

  status.textContent = "Yuklanmoqda...";

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const filePath =
    Date.now() + "-" + Math.random().toString(36).slice(2) +
    "-" + safeName;

  const { error: uploadError } =
    await supabaseClient.storage
      .from(BUCKET)
      .upload(filePath, file);

  if (uploadError) {
    status.textContent = "Fayl yuklanmadi: " + uploadError.message;
    return;
  }

  const { data: publicData } =
    supabaseClient.storage
      .from(BUCKET)
      .getPublicUrl(filePath);

  const { error: insertError } =
    await supabaseClient
      .from("posts")
      .insert({
        title: title,
        type: type,
        media_url: publicData.publicUrl
      });

  if (insertError) {
    status.textContent =
      "Ma'lumot saqlanmadi: " + insertError.message;
    return;
  }

  status.textContent = "Muvaffaqiyatli joylandi!";

  document.getElementById("post-title").value = "";
  document.getElementById("media-file").value = "";

  loadPosts();
}

// Saytdagi materiallarni chiqarish
async function loadPosts() {
  const { data, error } = await supabaseClient
    .from("posts")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Yangiliklarni yuklashda xato:", error);
    return;
  }

  const containers = {
    news: document.getElementById("news-list"),
    gallery: document.getElementById("gallery-list"),
    video: document.getElementById("video-list"),
    achievement: document.getElementById("achievement-list")
  };

  Object.values(containers).forEach(el => {
    el.innerHTML = "";
  });

  data.forEach(post => {
    const card = document.createElement("article");
    card.className = "card";

    const heading = document.createElement("h3");
    heading.textContent = post.title;
    heading.style.padding = "15px";

    card.appendChild(heading);

    if (post.type === "video") {
      const video = document.createElement("video");
      video.src = post.media_url;
      video.controls = true;
      video.playsInline = true;
      card.appendChild(video);
    } else if (post.media_url) {
      const img = document.createElement("img");
      img.src = post.media_url;
      img.alt = post.title;
      img.loading = "lazy";
      card.appendChild(img);
    }

    const container = containers[post.type];

    if (container) {
      container.appendChild(card);
    }
  });

  Object.entries(containers).forEach(([type, container]) => {
    if (!container.children.length) {
      container.textContent = "Hozircha materiallar yo‘q.";
    }
  });
}

// Sahifa ochilganda
document.addEventListener("DOMContentLoaded", async () => {
  if (typeof supabaseClient === "undefined") {
    console.error("Supabase sozlamalari topilmadi.");
    return;
  }

  const { data } = await supabaseClient.auth.getSession();

  if (data.session) {
    document.getElementById("upload-area").hidden = false;
    document.getElementById("admin-status").textContent =
      "Administrator tizimga kirgan.";
  }

  loadPosts();
});
```
