const imageFiles = [
  "images/image 1.jpeg",
  "images/image 2.jpeg",
  "images/image 3.jpeg",
  "images/image 4.jpeg",
  "images/image 5.jpeg",
  "images/image 6.jpeg",
  "images/image 7.jpeg",
  "images/image 8.jpeg",
  "images/image 9.jpeg"
];

const videoFiles = [
  "videos/video 1.mp4",
  "videos/video 2.mp4",
  "videos/video 3.mp4",
  "videos/video 4.mp4"
];

const backgroundVideoCandidates = [
  "video one piece/YTDown.com_YouTube_Media_SR89b0qqRAg_001_1080p.mp4"
];

const galleryItems = imageFiles.map((src, index) => ({
  src,
  tag: "Souvenir",
  alt: `Souvenir ${index + 1} de Djamilla`
}));

const quotePool = [
  "Capitaine Djamilla: ton sourire vaut plus que le plus grand des tresors.",
  "Comme un equipage uni, ta force vient de tes liens et de ton coeur.",
  "Continue de naviguer vers tes reves, meme quand la mer bouge fort.",
  "Aujourd'hui, le drapeau du crew est rose et celebre ta lumiere."
];

const birthday = new Date("2011-02-24T00:00:00");
const gallery = document.getElementById("imageGallery");
const videoGrid = document.getElementById("videoGrid");
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightboxImage");
const closeLightbox = document.getElementById("closeLightbox");
const surpriseBtn = document.getElementById("surpriseBtn");
const megaCelebrateBtn = document.getElementById("megaCelebrateBtn");
const printPhotosBtn = document.getElementById("printPhotosBtn");
const quoteBox = document.getElementById("quoteBox");
const bgVideo = document.getElementById("onePieceBackgroundVideo");
const canvas = document.getElementById("celebrationCanvas");
const ctx = canvas.getContext("2d");
const celebrParticles = [];
const bountyValueEl = document.getElementById("bountyValue");

function setAge() {
  const now = new Date();
  let age = now.getFullYear() - birthday.getFullYear();
  const hasHadBirthdayThisYear =
    now.getMonth() > birthday.getMonth() ||
    (now.getMonth() === birthday.getMonth() && now.getDate() >= birthday.getDate());

  if (!hasHadBirthdayThisYear) {
    age -= 1;
  }

  document.getElementById("ageValue").textContent = String(age);
}

function nextBirthday() {
  const now = new Date();
  let next = new Date(now.getFullYear(), birthday.getMonth(), birthday.getDate());
  if (next <= now) {
    next = new Date(now.getFullYear() + 1, birthday.getMonth(), birthday.getDate());
  }
  return next;
}

function updateCountdown() {
  const now = new Date();
  const target = nextBirthday();
  const diff = target - now;

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  document.getElementById("days").textContent = String(days).padStart(2, "0");
  document.getElementById("hours").textContent = String(hours).padStart(2, "0");
  document.getElementById("minutes").textContent = String(minutes).padStart(2, "0");
  document.getElementById("seconds").textContent = String(seconds).padStart(2, "0");
}

function renderGallery() {
  galleryItems.forEach((item, index) => {
    const card = document.createElement("article");
    card.className = "photo-card";
    card.style.animationDelay = `${index * 0.06}s`;

    const img = document.createElement("img");
    img.src = item.src;
    img.alt = item.alt;
    img.loading = "lazy";

    const tag = document.createElement("span");
    tag.className = "photo-tag";
    tag.textContent = item.tag;

    card.append(img, tag);
    card.addEventListener("click", () => openLightbox(item.src));
    gallery.appendChild(card);
  });
}

function renderVideos() {
  videoFiles.forEach((src, index) => {
    const card = document.createElement("article");
    card.className = "video-card";

    const video = document.createElement("video");
    video.src = src;
    video.controls = true;
    video.preload = "metadata";
    video.playsInline = true;

    const label = document.createElement("p");
    label.className = "video-label";
    label.textContent = `Video souvenir ${index + 1}`;

    video.addEventListener("play", () => {
      const otherVideos = videoGrid.querySelectorAll("video");
      otherVideos.forEach((otherVideo) => {
        if (otherVideo !== video && !otherVideo.paused) {
          otherVideo.pause();
        }
      });
      muteBackgroundVideoAudio();
    });

    const maybeRestoreBackgroundAudio = () => {
      const videos = videoGrid.querySelectorAll("video");
      const isAnyVideoPlaying = Array.from(videos).some((v) => !v.paused && !v.ended);
      if (!isAnyVideoPlaying) {
        unmuteBackgroundVideoAudio();
      }
    };

    video.addEventListener("pause", maybeRestoreBackgroundAudio);
    video.addEventListener("ended", maybeRestoreBackgroundAudio);

    card.append(video, label);
    videoGrid.appendChild(card);
  });
}

function openLightbox(src) {
  lightboxImage.src = src;
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
}

function closeLightboxView() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  lightboxImage.src = "";
}

function cycleQuotes() {
  let i = 0;
  quoteBox.textContent = quotePool[i];
  setInterval(() => {
    i = (i + 1) % quotePool.length;
    quoteBox.style.opacity = "0";
    setTimeout(() => {
      quoteBox.textContent = quotePool[i];
      quoteBox.style.opacity = "1";
    }, 250);
  }, 4200);
}

function setupRevealObserver() {
  const sections = document.querySelectorAll(".reveal");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  sections.forEach((section) => observer.observe(section));
}

function sizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function burstConfetti(multiplier = 1) {
  const amount = Math.floor(70 * multiplier);
  for (let i = 0; i < amount; i += 1) {
    celebrParticles.push({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * canvas.height * 0.3,
      vx: -2 + Math.random() * 4,
      vy: 1 + Math.random() * 4.8,
      size: 3 + Math.random() * 5,
      rotation: Math.random() * 360,
      vr: -7 + Math.random() * 14,
      color: ["#ff4fa3", "#ff89c7", "#ffd37d", "#fff0f7", "#f7b1db"][Math.floor(Math.random() * 5)],
      life: 200 + Math.random() * 140
    });
  }
}

function animateConfetti() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = celebrParticles.length - 1; i >= 0; i -= 1) {
    const p = celebrParticles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.rotation += p.vr;
    p.life -= 1.5;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate((p.rotation * Math.PI) / 180);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 1.45);
    ctx.restore();

    if (p.life <= 0 || p.y > canvas.height + 30) {
      celebrParticles.splice(i, 1);
    }
  }

  requestAnimationFrame(animateConfetti);
}

function setupParallax() {
  const hero = document.querySelector(".hero");
  document.addEventListener("mousemove", (event) => {
    const x = (event.clientX / window.innerWidth - 0.5) * 7;
    const y = (event.clientY / window.innerHeight - 0.5) * 7;
    hero.style.transform = `translate(${x}px, ${y}px)`;
  });
}

function isAnyForegroundVideoPlaying() {
  const videos = videoGrid.querySelectorAll("video");
  return Array.from(videos).some((video) => !video.paused && !video.ended);
}

function tryPlayBackgroundVideo() {
  if (!bgVideo) {
    return;
  }

  const startPromise = bgVideo.play();
  if (startPromise && typeof startPromise.catch === "function") {
    startPromise.catch(() => {
      // Some browsers block autoplay until first user interaction.
    });
  }
}

function muteBackgroundVideoAudio() {
  if (!bgVideo) {
    return;
  }
  bgVideo.muted = true;
}

function unmuteBackgroundVideoAudio() {
  if (!bgVideo) {
    return;
  }

  bgVideo.muted = false;
  bgVideo.volume = 0.35;
  tryPlayBackgroundVideo();
}

function setupBackgroundVideo() {
  if (!bgVideo) {
    return;
  }

  let currentCandidateIndex = 0;
  const candidates = backgroundVideoCandidates.map((path) => encodeURI(path));

  const loadCurrentCandidate = () => {
    if (currentCandidateIndex >= candidates.length) {
      bgVideo.style.display = "none";
      return;
    }

    bgVideo.src = candidates[currentCandidateIndex];
    bgVideo.load();
    tryPlayBackgroundVideo();
  };

  bgVideo.addEventListener("error", () => {
    currentCandidateIndex += 1;
    loadCurrentCandidate();
  });

  bgVideo.addEventListener("play", () => {
    if (isAnyForegroundVideoPlaying()) {
      muteBackgroundVideoAudio();
    }
  });

  bgVideo.addEventListener("canplay", () => {
    if (isAnyForegroundVideoPlaying()) {
      muteBackgroundVideoAudio();
      return;
    }
    unmuteBackgroundVideoAudio();
  });

  bgVideo.volume = 0.35;
  loadCurrentCandidate();

  const unlockAutoplay = () => {
    if (isAnyForegroundVideoPlaying()) {
      muteBackgroundVideoAudio();
      return;
    }
    unmuteBackgroundVideoAudio();
  };

  document.addEventListener("pointerdown", unlockAutoplay, { once: true });
  document.addEventListener("keydown", unlockAutoplay, { once: true });
}

function animateBountyValue() {
  if (!bountyValueEl) {
    return;
  }

  const target = Number(bountyValueEl.dataset.target || "0");
  const duration = 2200;
  const startTime = performance.now();

  function step(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - (1 - progress) * (1 - progress);
    const current = Math.floor(target * eased);
    bountyValueEl.textContent = current.toLocaleString("fr-FR");

    if (progress < 1) {
      requestAnimationFrame(step);
      return;
    }

    burstConfetti(0.9);
  }

  requestAnimationFrame(step);
}

closeLightbox.addEventListener("click", closeLightboxView);
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) {
    closeLightboxView();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && lightbox.classList.contains("open")) {
    closeLightboxView();
  }
});

surpriseBtn.addEventListener("click", () => burstConfetti(1));
megaCelebrateBtn.addEventListener("click", () => burstConfetti(2.4));
if (printPhotosBtn) {
  printPhotosBtn.addEventListener("click", () => window.print());
}
window.addEventListener("resize", sizeCanvas);

setAge();
updateCountdown();
setInterval(updateCountdown, 1000);
renderGallery();
renderVideos();
setupBackgroundVideo();
animateBountyValue();
cycleQuotes();
setupRevealObserver();
sizeCanvas();
animateConfetti();
setupParallax();
