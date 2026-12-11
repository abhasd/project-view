// Configuration - REPLACE WITH YOUR GITHUB USERNAME
const USERNAME = "abhasd";
const GITHUB_API = "https://api.github.com";

const statusEl = document.getElementById("status");
const listEl = document.getElementById("repo-list");

function setStatus(msg, remove = false) {
  if (!statusEl) return;
  statusEl.textContent = msg;
  if (remove) {
    statusEl.remove();
  }
}

function createLanguageBadge(lang, color) {
  if (!lang) return "";
  const colorStyle = color ? `style="background: ${color};"` : "";
  return `<span class="lang-badge" ${colorStyle}>${lang}</span>`;
}

async function fetchRepoLanguages(owner, repo) {
  try {
    const res = await fetch(`${GITHUB_API}/repos/${owner}/${repo}/languages`, {
      headers: { Accept: "application/vnd.github+json" }
    });
    if (!res.ok) return {};
    return await res.json();
  } catch {
    return {};
  }
}

function getPrimaryLanguage(languages) {
  if (!languages || Object.keys(languages).length === 0) return null;
  return Object.entries(languages)
    .sort((a, b) => b[1] - a[1])[0][0];
}

function getLanguageColor(lang) {
  const colors = {
    JavaScript: "#f1e05a",
    TypeScript: "#2b7489",
    Python: "#3572A5",
    Java: "#b07219",
    Go: "#00ADD8",
    Rust: "#dea584",
    C: "#555555",
    "C++": "#f34b7d",
    "C#": "#178600",
    PHP: "#4F5D95",
    Ruby: "#701516",
    Swift: "#ffac45",
    Kotlin: "#F18E33",
    Dart: "#00B4AB",
    HTML: "#e34c26",
    CSS: "#563d7c",
    Shell: "#89e051",
    Vue: "#42b883",
    Svelte: "#ff3e00",
    Lua: "#000080",
    R: "#198CE7",
    Julia: "#a270ba",
    Scala: "#c22d40",
    Haskell: "#5e5086",
    Elixir: "#6e4a7e",
    Clojure: "#db5855",
    Erlang: "#B83998",
    FSharp: "#b845fc",
    OCaml: "#3be133",
    Reason: "#ff5847",
    Dart: "#00B4AB",
  };
  return colors[lang] || "#8b949e";
}

function repoCard(repo) {
  const name = repo.name || "unknown";
  const desc = repo.description ? repo.description : "No description provided";
  const htmlUrl = repo.html_url;
  const stars = repo.stargazers_count ?? 0;
  const forks = repo.forks_count ?? 0;
  const primaryLang = repo.language || "—";
  const langColor = getLanguageColor(primaryLang);
  const updatedAt = repo.updated_at ? new Date(repo.updated_at).toLocaleDateString() : "—";
  const isFork = repo.fork;
  const isPrivate = repo.private;

  const el = document.createElement("article");
  el.className = "repo-card project-card";
  el.innerHTML = `
    <header class="repo-header">
      <h3><a href="${htmlUrl}" target="_blank" rel="noopener noreferrer">${name}</a></h3>
      ${isFork ? '<span class="badge fork">Fork</span>' : ''}
      ${isPrivate ? '<span class="badge private">Private</span>' : ''}
    </header>
    <p class="repo-desc">${desc}</p>
    <footer class="repo-meta">
      <div class="repo-lang">
        ${primaryLang !== "—" ? createLanguageBadge(primaryLang, langColor) : '<span class="lang-badge muted">—</span>'}
      </div>
      <div class="repo-stats">
        <span class="stat" title="Stars">★ ${stars.toLocaleString()}</span>
        <span class="stat" title="Forks">⟳ ${forks.toLocaleString()}</span>
      </div>
    </footer>
  `;
  return el;
}

async function loadRepos() {
  if (!listEl) return;

  setStatus("Loading repositories…");
  listEl.innerHTML = "";

  const url = `${GITHUB_API}/users/${encodeURIComponent(USERNAME)}/repos?per_page=100&sort=updated&type=owner`;

  try {
    const res = await fetch(url, {
      headers: { Accept: "application/vnd.github+json" }
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`GitHub API error (${res.status}): ${errText || res.statusText}`);
    }

    const repos = await res.json();
    if (!Array.isArray(repos)) {
      setStatus("Unexpected response from GitHub.");
      return;
    }

    if (repos.length === 0) {
      setStatus("No public repositories found.");
      return;
    }

    // Filter out forks by default, but show them with a badge
    const displayRepos = repos.filter(r => !r.fork || r.fork); // Show all, fork badge handles it

    for (const repo of displayRepos) {
      listEl.appendChild(repoCard(repo));
    }

    setStatus("", true);
  } catch (e) {
    console.error(e);
    setStatus(`Failed to load repositories: ${e.message}`);
  }
}

// Initialize when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}

function init() {
  loadRepos();
  initScrollSpy();
  initProjectCardLinks();
}

function initScrollSpy() {
  const sections = document.querySelectorAll(".page-section[id]");
  const navLinks = document.querySelectorAll(".nav-links a[href^=\"#\"]");

  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
          });
        }
      });
    },
    { rootMargin: "-30% 0px -60% 0px", threshold: 0 }
  );

  sections.forEach((section) => observer.observe(section));
}

function initProjectCardLinks() {
  const cards = document.querySelectorAll(".project-card[data-url]");
  cards.forEach((card) => {
    card.addEventListener("click", (e) => {
      // Don't navigate if clicking on a link inside the card
      if (e.target.closest("a")) return;
      const url = card.getAttribute("data-url");
      if (url) window.open(url, "_blank", "noopener,noreferrer");
    });
    // Keyboard accessibility
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        card.click();
      }
    });
    // Make it focusable
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `Open ${card.querySelector("h3")?.textContent || "project"}`);
  });
}
