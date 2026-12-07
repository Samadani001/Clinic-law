// =========================================================================
// 0. FIREBASE CONFIGURATION (Zero-Dependency Direct Cloud Connector)
// =========================================================================
const firebaseConfig = {
  apiKey: "AIzaSyASuHQr5Lb3MDgwgRsd_rWwqm7_FH7hgBk",
  authDomain: "https://firebaseapp.com",
  projectId: "udusok-law-clinic",
  storageBucket: "udusok-law-clinic.firebasestorage.app",
  messagingSenderId: "326153949470",
  appId: "1:326153949470:web:0fa399bfde9bdce82c790f"
};

let currentUserToken = sessionStorage.getItem("clc_token") || null;
let currentUserEmail = sessionStorage.getItem("clc_email") || null;

// Direct Firebase Auth & Firestore Connector (Needs NO external <script> files)
const fbRest = {
  async signIn(email, password) {
    const res = await fetch(
      `https://googleapis.com{firebaseConfig.apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, returnSecureToken: true })
      }
    );
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || "Invalid email or password");
    currentUserToken = data.idToken;
    currentUserEmail = data.email;
    sessionStorage.setItem("clc_token", data.idToken);
    sessionStorage.setItem("clc_email", data.email);
    return data;
  },
  signOut() {
    currentUserToken = null;
    currentUserEmail = null;
    sessionStorage.removeItem("clc_token");
    sessionStorage.removeItem("clc_email");
  },
  async getDocs(collection) {
    const res = await fetch(
      `https://googleapis.com{firebaseConfig.projectId}/databases/(default)/documents/${collection}`
    );
    if (!res.ok) return [];
    const data = await res.json();
    if (!data.documents) return [];
    return data.documents.map((doc) => {
      const id = doc.name.split("/").pop();
      const obj = { id };
      for (const [k, v] of Object.entries(doc.fields || {})) {
        obj[k] = v.stringValue ?? v.integerValue ?? "";
      }
      return obj;
    }).reverse();
  },
  async getDoc(collection, id) {
    const res = await fetch(
      `https://googleapis.com{firebaseConfig.projectId}/databases/(default)/documents/${collection}/${id}`
    );
    if (!res.ok) return null;
    const doc = await res.json();
    const obj = { id };
    for (const [k, v] of Object.entries(doc.fields || {})) {
      obj[k] = v.stringValue ?? v.integerValue ?? "";
    }
    return obj;
  },
  async addDoc(collection, fieldsObj) {
    const fields = {};
    for (const [k, v] of Object.entries(fieldsObj)) {
      fields[k] = { stringValue: String(v) };
    }
    const res = await fetch(
      `https://googleapis.com{firebaseConfig.projectId}/databases/(default)/documents/${collection}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${currentUserToken}`
        },
        body: JSON.stringify({ fields })
      }
    );
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || "Permission denied. Check Firestore Rules.");
    return data;
  },
  async deleteDoc(collection, id) {
    const res = await fetch(
      `https://googleapis.com{firebaseConfig.projectId}/databases/(default)/documents/${collection}/${id}`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${currentUserToken}` }
      }
    );
    if (!res.ok) throw new Error("Could not delete item.");
  }
};

// =========================================================================
// 1A. FACULTY PATRONS & STAFF ADVISERS DATA
// =========================================================================
const patrons = [
  {
    name: "Prof. Kabiru Garba Muhammad",
    subtitle: "Faculty of Law, UDUSOK",
    role: "Dean of Law & Grand Patron",
    photo: "Asset/Dean.jpeg",
    bio: "Provides institutional leadership, policy guidance, and faculty oversight for clinical legal education at Usmanu Danfodiyo University, Sokoto."
  },
  {
    name: "Dr. M. M. Aliyu",
    subtitle: "Lecturer, Faculty of Law",
    role: "Staff Adviser & Clinic Coordinator",
    photo: "Asset/mansur.jpeg",
    bio: "Supervises student clinicians on case intake, ethical compliance, Alternative Dispute Resolution (ADR), community outreach, and NULAI Nigeria clinical standards."
  }
];

// =========================================================================
// 1B. DEFAULT STUDENT EXECUTIVE COUNCIL DATA
// =========================================================================
const defaultExecutives = [
  {
    id: "static-1",
    name: "Aisha Qasim Maijega",
    subtitle: "500 Level, Faculty of Law",
    role: "Deputy Director General",
    photo: "Asset/maijega.jpeg",
    bio: "Assists the Director General in coordinating internal clinical operations, student clinician schedules, and departmental case supervision."
  },
  {
    id: "static-2",
    name: "Alaro Abdullahi",
    subtitle: "300 Level, Faculty of Law",
    role: "Director of Programs",
    photo: "Asset/alaro.jpeg",
    bio: "Plans and executes clinical workshops, prison decongestion exercises, court observation duties, and institutional advocacy events."
  },
  {
    id: "static-3",
    name: "Bello Saifnasr Ajibade",
    subtitle: "500 Level, Faculty of Law",
    role: "Deputy Director, Street Law",
    photo: "Asset/saif.jpeg",
    bio: "Coordinates grassroots legal literacy campaigns across secondary schools, markets, and rural communities in Sokoto State."
  },
  {
    id: "static-4",
    name: "Aisha Ali Isah",
    subtitle: "400 Level, Faculty of Law",
    role: "Deputy Director, Freedom of Information",
    photo: "Asset/Aiaha ali.jpeg",
    bio: "Leads public accountability initiatives, Freedom of Information (FOI) requests, and civic transparency advocacy."
  },
  {
    id: "static-5",
    name: "Naziru Sulaiman",
    subtitle: "400 Level, Faculty of Law",
    role: "Deputy Director, Pre-Trial Detention",
    photo: "Asset/naxiru.jpeg",
    bio: "Supervises custodial centre visits, inmate file audits, and pro bono bail referrals for awaiting-trial detainees."
  },
  {
    id: "static-6",
    name: "Muhammad Ndagi Usman",
    subtitle: "400 Level, Faculty of Law",
    role: "Deputy Director, Human Rights",
    photo: "Asset/ndagi.jpeg",
    bio: "Coordinates fundamental rights enforcement clinics, legal counseling on civil liberties, and vulnerable group protection."
  },
  {
    id: "static-7",
    name: "Marufdeen Muhammed Yasin",
    subtitle: "300 Level, Faculty of Law",
    role: "Assistant Deputy Director, ADR",
    photo: "Asset/yasin.jpeg",
    bio: "Supports community mediation sessions, amicable dispute settlement drafting, and campus conciliation clinics."
  },
  {
    id: "static-8",
    name: "Zainab Babangida Maidabino",
    subtitle: "500 Level, Faculty of Law",
    role: "Assistant Director, Pre-Trial Detention",
    photo: "Asset/maidabino.jpeg",
    bio: "Assists in tracking awaiting-trial detainee case files, liaison with legal aid counsel, and correctional outreach logistics."
  },
  {
    id: "static-9",
    name: "Zainab Wali",
    subtitle: "500 Level, Faculty of Law",
    role: "Lead Facilitator",
    photo: "Asset/wali.jpeg",
    bio: "Coordinates interactive clinical training modules, moot counseling simulations, and peer mentorship for junior clinicians."
  },
  {
    id: "static-10",
    name: "Safiyya Abubakar Matazu",
    subtitle: "400 Level, Faculty of Law",
    role: "Deputy Facilitator",
    photo: "Asset/mtz.jpeg",
    bio: "Assists in organizing clinical skill sessions, Street Law teaching modules, and student clinician assessments."
  },
  {
    id: "static-11",
    name: "Muhammad Nasiru Junju",
    subtitle: "500 Level, Faculty of Law",
    role: "Financial Secretary",
    photo: "Asset/junju.jpeg",
    bio: "Maintains transparent financial records, project budgets, and grant accountability for all Law Clinic initiatives."
  },
  {
    id: "static-12",
    name: "Suleiman Raudat Mohammed",
    subtitle: "300 Level, Faculty of Law",
    role: "Public Relations Officer",
    photo: "Asset/raudat.jpeg",
    bio: "Directs public communications, media coverage, institutional branding, and stakeholder correspondence."
  },
  {
    id: "static-13",
    name: "Muhammad Dahir",
    subtitle: "400 Level, Faculty of Law",
    role: "Publication Manager I",
    photo: "Asset/dahiru.jpeg",
    bio: "Heads legal research teams, editorial review of the Law Clinic Journal, and empirical access-to-justice publications."
  },
  {
    id: "static-14",
    name: "Muazu Samaila",
    subtitle: "300 Level, Faculty of Law",
    role: "Publication Manager II",
    photo: "Asset/muazu.jpeg",
    bio: "Co-edits policy briefs, Street Law educational pamphlets, and digital scholarly articles for the clinic."
  },
  {
    id: "static-15",
    name: "Amina NaAllah Idris",
    subtitle: "400 Level, Faculty of Law",
    role: "Assistant Director, Freedom of Information",
    photo: "Asset/naallah.jpeg",
    bio: "Supports statutory information requests, public institution compliance tracking, and civic awareness research."
  },
  {
    id: "static-16",
    name: "Amina Mika'il",
    subtitle: "500 Level, Faculty of Law",
    role: "Assistant Director, Pre-Trial Detention",
    photo: "Asset/mikail.jpeg",
    bio: "Collaborates on custodial centre legal aid clinics, detainee interviewing, and case follow-up documentation."
  }
];

// =========================================================================
// 1C. DEFAULT SAMPLE PUBLICATIONS
// =========================================================================
const defaultArticles = [
  {
    id: "sample-1",
    title: "Decongesting Custodial Centres in Sokoto State: The Role of Student Law Clinicians",
    category: "Policy Brief",
    author: "Editorial Board • Caliphate Law Clinic",
    date: "2026/2027 Session",
    readTime: "4 min read",
    summary: "An empirical review of awaiting-trial inmate statistics and how early clinical legal intervention accelerates bail applications and case referrals.",
    body: "Pre-trial detention remains one of the most pressing challenges confronting criminal justice administration in Nigeria. Many awaiting-trial inmates remain in custody for months due to lack of legal representation, inability to perfect minor bail conditions, or missing case files.\n\nThrough supervised visits to Sokoto Custodial Centres, clinicians of the Caliphate Law Clinic interview detainees, verify charge statuses, and collaborate with the Legal Aid Council of Nigeria and private pro bono practitioners to secure timely legal representation.\n\nThis policy brief outlines actionable recommendations for periodic magistrate prison audits, expanded non-custodial sentencing, and strengthened university-stakeholder legal aid partnerships."
  },
  {
    id: "sample-2",
    title: "Alternative Dispute Resolution (ADR) as a Tool for Grassroots Peacebuilding",
    category: "Clinic Journal",
    author: "ADR & Mediation Unit • UDUSOK",
    date: "2026/2027 Session",
    readTime: "5 min read",
    summary: "Examining how student-supervised mediation resolves landlord-tenant, family, and neighbourhood disputes amicably without protracted litigation.",
    body: "Formal court litigation is often costly, adversarial, and slow for indigent residents seeking practical remedies in everyday civil disputes. Alternative Dispute Resolution (ADR) offers a culturally resonant and accessible pathway to justice.\n\nAt the Caliphate Law Clinic, trained student mediators facilitate voluntary dialogue between disputing parties under the direct supervision of qualified lecturers and legal practitioners. Over the past sessions, mediation sessions have successfully resolved tenancy disagreements, minor commercial claims, and domestic matters while preserving community harmony."
  },
  {
    id: "sample-3",
    title: "Utilizing the Freedom of Information Act to Promote Local Accountability",
    category: "Case Commentary",
    author: "FOI & Governance Unit • UDUSOK",
    date: "2026/2027 Session",
    readTime: "3 min read",
    summary: "A practical guide for civil society and citizens on requesting public records and enforcing transparency rights under Nigerian law.",
    body: "Access to public information is foundational to democratic accountability and good governance. Under the Freedom of Information Act, citizens and public-interest groups possess the statutory right to request records held by public institutions.\n\nThis commentary breaks down the statutory timelines for public bodies to respond, permissible exemptions, and how the Caliphate Law Clinic assists community organizations in drafting compliant information requests."
  }
];

// =========================================================================
// HELPER: Compress Uploaded Portrait Photo
// =========================================================================
const compressImageToBase64 = (file, maxWidth = 340, quality = 0.78) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const scale = Math.min(1, maxWidth / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
      img.src = event.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

// =========================================================================
// DEDICATED ARTICLE READER PAGE LOGIC (article.html)
// =========================================================================
const initArticleReaderPage = async () => {
  const readerContainer = document.getElementById("articleReaderContainer");
  if (!readerContainer) return;

  const params = new URLSearchParams(window.location.search);
  const articleId = params.get("id");

  if (!articleId) {
    readerContainer.innerHTML = `<p>Publication not found. <a href="index.html#publications">Return to Publications &rarr;</a></p>`;
    return;
  }

  let article = defaultArticles.find((a) => a.id === articleId);
  if (!article) {
    article = await fbRest.getDoc("publications", articleId);
  }

  if (!article) {
    readerContainer.innerHTML = `
      <h2>Publication Not Found</h2>
      <p style="margin: 1rem 0;">This article may have been moved or removed by the editorial board.</p>
      <a href="index.html#publications" class="btn btn-primary">&larr; Back to All Publications</a>
    `;
    return;
  }

  document.title = `${article.title} | Caliphate Law Clinic`;
  readerContainer.innerHTML = `
    <div class="article-reader-header">
      <span class="pub-tag">${article.category}</span>
      <h1>${article.title}</h1>
      <div class="article-reader-meta">
        <span><strong>Author:</strong> ${article.author}</span>
        <span>•</span>
        <span><strong>Published:</strong> ${article.date}</span>
        <span>•</span>
        <span>${article.readTime || "4 min read"}</span>
      </div>
    </div>
    <div class="article-reader-abstract">
      <strong>Abstract:</strong> ${article.summary}
    </div>
    <div class="article-reader-content">${article.body}</div>
    <div class="article-reader-actions">
      <a href="index.html#publications" class="btn btn-secondary-dark">&larr; Back to All Publications</a>
      <div style="display: flex; gap: 0.65rem; flex-wrap: wrap;">
        <button type="button" id="copyArticleLinkBtn" class="btn btn-gold-outline" style="color: var(--primary); border-color: var(--primary);">Share Link</button>
        <button type="button" onclick="window.print()" class="btn btn-primary">Print / Save Article</button>
      </div>
    </div>
  `;

  document.getElementById("copyArticleLinkBtn")?.addEventListener("click", () => {
    navigator.clipboard?.writeText(window.location.href);
    alert("Article link copied! You can paste and share it anywhere.");
  });
};

document.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  if (document.getElementById("articleReaderContainer")) {
    initArticleReaderPage();
    return;
  }

  // Mobile Navigation Toggle
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  menuToggle?.addEventListener("click", () => navLinks.classList.toggle("open"));
  navLinks?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => navLinks.classList.remove("open"));
  });

  // State
  let currentExecutives = [...defaultExecutives];
  let currentArticles = [...defaultArticles];
  let isAdminLoggedIn = !!currentUserToken;

  const patronGrid = document.getElementById("patronGrid");
  const execGrid = document.getElementById("execGrid");
  const pubGrid = document.getElementById("pubGrid");
  const adminStudio = document.getElementById("adminStudio");
  const loginModal = document.getElementById("loginModal");

  const syncAdminUI = () => {
    isAdminLoggedIn = !!currentUserToken;
    if (adminStudio) {
      adminStudio.hidden = !isAdminLoggedIn;
      if (isAdminLoggedIn) {
        document.getElementById("adminUserEmail").textContent = `Logged in as: ${currentUserEmail}`;
      }
    }
    renderArticles();
    renderExecutives();
  };

  // Portrait Card Builder
  const createCardHTML = (person, index, type, cardClass) => {
    const initials = encodeURIComponent(person.name.split(" ").slice(0, 2).join(" "));
    const placeholder = `https://placehold.co{initials}`;

    return `
      <article class="${cardClass}" data-type="${type}" data-index="${index}">
        <div class="exec-photo-wrap">
          <img src="${person.photo}" alt="${person.name}" loading="lazy" onerror="this.onerror=null;this.src='${placeholder}';" />
        </div>
        <div class="exec-info">
          <div>
            <h3 class="exec-name">${person.name}</h3>
            <span class="exec-level">${person.subtitle}</span>
            <span class="exec-role">${person.role}</span>
          </div>
          <div>
            <span class="exec-footer-link" style="display: block;">View Full Profile &rarr;</span>
            ${
              type === "exec" && isAdminLoggedIn && !String(person.id).startsWith("static-")
                ? `<button type="button" class="exec-remove-btn" data-remove-exec="${person.id}">Remove Officer</button>`
                : ""
            }
          </div>
        </div>
      </article>
    `;
  };

  if (patronGrid) {
    patronGrid.innerHTML = patrons.map((p, i) => createCardHTML(p, i, "patron", "patron-card")).join("");
  }

  let mobileToggleWrap = null;
  const renderExecutives = () => {
    if (!execGrid) return;
    execGrid.innerHTML = currentExecutives.map((ex, i) => createCardHTML(ex, i, "exec", "exec-card")).join("");

    if (mobileToggleWrap) mobileToggleWrap.remove();
    if (currentExecutives.length > 4) {
      mobileToggleWrap = document.createElement("div");
      mobileToggleWrap.className = "exec-more-wrap";
      const moreBtn = document.createElement("button");
      moreBtn.type = "button";
      moreBtn.className = "btn btn-primary exec-more-btn";
      moreBtn.textContent = execGrid.classList.contains("show-all")
        ? "Show Less"
        : `View All Executives (${currentExecutives.length - 4} More)`;
      moreBtn.addEventListener("click", () => {
        const isExpanded = execGrid.classList.toggle("show-all");
        moreBtn.textContent = isExpanded ? "Show Less" : `View All Executives (${currentExecutives.length - 4} More)`;
      });
      mobileToggleWrap.appendChild(moreBtn);
      execGrid.insertAdjacentElement("afterend", mobileToggleWrap);
    }
  };

  const loadCloudExecutives = async () => {
    const cloudExecs = await fbRest.getDocs("executives");
    currentExecutives = [...cloudExecs, ...defaultExecutives];
    renderExecutives();
  };

  // Profile Modal
  const bioModal = document.getElementById("bioModal");
  const openProfileModal = async (e) => {
    const removeBtn = e.target.closest("[data-remove-exec]");
    if (removeBtn && isAdminLoggedIn) {
      e.stopPropagation();
      if (confirm("Remove this officer from the Executive Council?")) {
        await fbRest.deleteDoc("executives", removeBtn.dataset.removeExec);
        await loadCloudExecutives();
      }
      return;
    }

    const card = e.target.closest("[data-type]");
    if (!card || !bioModal) return;
    const list = card.dataset.type === "patron" ? patrons : currentExecutives;
    const person = list[card.dataset.index];
    if (!person) return;

    document.getElementById("modalImg").src = person.photo;
    document.getElementById("modalName").textContent = person.name;
    document.getElementById("modalLevel").textContent = person.subtitle;
    document.getElementById("modalRole").textContent = person.role;
    document.getElementById("modalBio").textContent = person.bio;
    bioModal.classList.add("active");
    bioModal.setAttribute("aria-hidden", "false");
  };

  patronGrid?.addEventListener("click", openProfileModal);
  execGrid?.addEventListener("click", openProfileModal);

  const hideAllModals = () => {
    document.querySelectorAll(".modal.active").forEach((m) => {
      m.classList.remove("active");
      m.setAttribute("aria-hidden", "true");
    });
  };
  document.getElementById("closeModal")?.addEventListener("click", hideAllModals);
  document.getElementById("closeLoginModal")?.addEventListener("click", hideAllModals);
  document.querySelectorAll(".modal").forEach((m) => m.addEventListener("click", (e) => { if (e.target === m) hideAllModals(); }));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") hideAllModals(); });

  // Articles Rendering & Cloud Fetch
  const renderArticles = () => {
    if (!pubGrid) return;
    pubGrid.innerHTML = currentArticles
      .map(
        (art) => `
        <article class="pub-card">
          <div>
            <div class="pub-meta-top">
              <span class="pub-tag">${art.category}</span>
              <span class="pub-date">${art.date} • ${art.readTime || "4 min read"}</span>
            </div>
            <h3>${art.title}</h3>
            <p class="pub-summary">${art.summary}</p>
          </div>
          <div class="pub-footer">
            <span class="pub-author">${art.author}</span>
            <div class="pub-actions">
              <a href="article.html?id=${encodeURIComponent(art.id)}" class="read-more-btn">Read Full &rarr;</a>
              ${
                isAdminLoggedIn && !String(art.id).startsWith("sample-")
                  ? `<button type="button" class="delete-art-btn" data-del-id="${art.id}">Delete</button>`
                  : ""
              }
            </div>
          </div>
        </article>
      `
      )
      .join("");
  };

  const loadCloudArticles = async () => {
    const cloudArticles = await fbRest.getDocs("publications");
    currentArticles = cloudArticles.length > 0 ? [...cloudArticles, ...defaultArticles] : [...defaultArticles];
    renderArticles();
  };

  pubGrid?.addEventListener("click", async (e) => {
    const delBtn = e.target.closest("[data-del-id]");
    if (delBtn && isAdminLoggedIn) {
      if (confirm("Permanently delete this publication?")) {
        await fbRest.deleteDoc("publications", delBtn.dataset.delId);
        await loadCloudArticles();
      }
    }
  });

  // Studio Tabs
  document.querySelectorAll(".studio-tab").forEach((tabBtn) => {
    tabBtn.addEventListener("click", () => {
      document.querySelectorAll(".studio-tab").forEach((b) => b.classList.remove("active"));
      tabBtn.classList.add("active");
      const target = tabBtn.dataset.tab;
      document.querySelectorAll(".studio-panel").forEach((p) => { p.hidden = p.dataset.panel !== target; });
    });
  });

  // Admin Login / Logout
  document.getElementById("openAdminBtn")?.addEventListener("click", () => {
    if (isAdminLoggedIn) {
      adminStudio.hidden = false;
      adminStudio.scrollIntoView({ behavior: "smooth" });
      return;
    }
    document.getElementById("loginError").hidden = true;
    loginModal.classList.add("active");
    loginModal.setAttribute("aria-hidden", "false");
  });

  document.getElementById("adminLoginForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("adminEmail").value.trim();
    const password = document.getElementById("adminPassword").value;
    const errorEl = document.getElementById("loginError");
    try {
      await fbRest.signIn(email, password);
      e.target.reset();
      hideAllModals();
      syncAdminUI();
    } catch (err) {
      errorEl.textContent = "Login failed: " + err.message;
      errorEl.hidden = false;
    }
  });

  document.getElementById("logoutAdminBtn")?.addEventListener("click", () => {
    fbRest.signOut();
    syncAdminUI();
  });

  // Publish Article
  document.getElementById("publishForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!isAdminLoggedIn) return;
    const btn = document.getElementById("publishSubmitBtn");
    btn.disabled = true;
    btn.textContent = "Publishing...";
    const today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    try {
      await fbRest.addDoc("publications", {
        title: document.getElementById("artTitle").value.trim(),
        category: document.getElementById("artCategory").value,
        author: document.getElementById("artAuthor").value.trim(),
        readTime: document.getElementById("artReadTime").value.trim() || "4 min read",
        summary: document.getElementById("artSummary").value.trim(),
        body: document.getElementById("artBody").value.trim(),
        date: today
      });
            e.target.reset();
      await loadCloudArticles();
      alert("Article published live!");
    } catch (err) {
      alert("Error publishing article: " + err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "Publish Article Live";
    }
  });

  // Add Executive
  document.getElementById("addExecForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!isAdminLoggedIn) return;
    const fileInput = document.getElementById("execPhotoFile");
    if (!fileInput.files?.[0]) return alert("Please select a portrait photo.");
    const btn = document.getElementById("addExecSubmitBtn");
    btn.disabled = true;
    btn.textContent = "Saving Officer...";
    try {
      const compressedPhoto = await compressImageToBase64(fileInput.files[0]);
      await fbRest.addDoc("executives", {
        name: document.getElementById("execName").value.trim(),
        subtitle: document.getElementById("execLevel").value.trim(),
        role: document.getElementById("execRole").value.trim(),
        bio: document.getElementById("execBio").value.trim(),
        photo: compressedPhoto
      });
      e.target.reset();
      await loadCloudExecutives();
      alert("Executive officer added to the council!");
    } catch (err) {
      alert("Error adding executive: " + err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "Add Officer to Council";
    }
  });

  // Initialize Data & Counters
  syncAdminUI();
  loadCloudArticles();
  loadCloudExecutives();

  const counters = document.querySelectorAll(".counter");
  let counted = false;
  const statsSection = document.getElementById("statsSection");
  if (statsSection) {
    new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !counted) {
        counted = true;
        counters.forEach((c) => {
          const target = +c.dataset.target;
          let cur = 0;
          const step = () => {
            cur += target / 75;
            if (cur < target) {
              c.textContent = Math.ceil(cur) + "+";
              setTimeout(step, 20);
            } else {
              c.textContent = target + (target === 100 ? "%" : "+");
            }
          };
          step();
        });
      }
    }, { threshold: 0.4 }).observe(statsSection);
  }

  const handlePrint = () => window.print();
  document.getElementById("printBtn")?.addEventListener("click", handlePrint);
  document.getElementById("footerPrintBtn")?.addEventListener("click", handlePrint);
});

