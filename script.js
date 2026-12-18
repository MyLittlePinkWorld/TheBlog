
const navLinks = document.querySelectorAll('.nav-link[data-page]');
const pageViews = document.querySelectorAll('.page-view');

async function loadPublishedPosts() {
  const gossipContainer = document.getElementById("gossip-posts");
  const lifestyleContainer = document.getElementById("lifestyle-posts");

  if (!window.blogSupabase || !gossipContainer || !lifestyleContainer) {
    console.error("Blog containers or Supabase connection missing.");
    return;
  }

  const { data, error } = await window.blogSupabase
    .from("visitor_messages")
    .select("id, subject, category, message, initials, country, created_at, comments_enabled")
    .eq("status", "approved")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Could not load published posts:", error);
    return;
  }

  gossipContainer.replaceChildren();
  lifestyleContainer.replaceChildren();

  

function createPost(post) {
  const article = document.createElement("article");
  article.className = "message-bubble";

  const bubbleTop = document.createElement("div");
  bubbleTop.className = "bubble-top";

  const category = document.createElement("span");
  category.textContent = post.category === "gossip"
    ? "★ GOSSIP ★"
    : "♡ LIFESTYLE ADVICE ♡";

  const sparkle = document.createElement("span");
  sparkle.textContent = "✧";
  sparkle.className = "bubble-sparkle";

  bubbleTop.append(category, sparkle);

  const heading = document.createElement("h2");
  heading.className = "bubble-title";
  heading.textContent = post.subject;

  const paragraph = document.createElement("p");
  paragraph.className = "bubble-message";
  paragraph.textContent = post.message;

  const divider = document.createElement("div");
  divider.className = "bubble-divider";

  const meta = document.createElement("div");
  meta.className = "bubble-meta";

  const author = document.createElement("span");
  author.textContent = "♡ " + post.initials;

  if (post.country && post.country.trim()) {
    author.textContent += " · " + post.country.trim().toUpperCase();
  }

  const date = document.createElement("span");
  date.textContent = new Date(post.created_at)
    .toLocaleDateString("en-GB");

  meta.append(author, date);

  const bubbleFooter = document.createElement("div");
  bubbleFooter.className = "bubble-footer";
  bubbleFooter.textContent = "XOXO ♡";

  article.append(
    bubbleTop,
    heading,
    paragraph,
    divider,
    meta,
    bubbleFooter
  );

  return article;
}



  data.forEach(post => {
    if (post.category === "gossip") {
      gossipContainer.appendChild(createPost(post));
    } else if (post.category === "lifestyle_advice") {
      lifestyleContainer.appendChild(createPost(post));
    }
  });

  if (gossipContainer.children.length === 0) {
    gossipContainer.textContent = "No gossip just yet. Check back soon ♡";
  }

  if (lifestyleContainer.children.length === 0) {
    lifestyleContainer.textContent = "No lifestyle advice just yet. Check back soon ♡";
  }
}

function showPage(page) {
  pageViews.forEach(view => {
    const active = view.dataset.view === page;
    view.hidden = !active;
    view.classList.toggle('active', active);
  });

  navLinks.forEach(link => {
    const active = link.dataset.page === page;
    link.classList.toggle('active', active);

    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });

  history.replaceState(null, '', `#${page}`);
  window.scrollTo({ top: 0, behavior: 'smooth' });

  if (page === "gossip" || page === "lifestyle-advice") {
    loadPublishedPosts();
  }
}

navLinks.forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    showPage(link.dataset.page);
  });
});

document.querySelectorAll('[data-go]').forEach(button => {
  button.addEventListener('click', () => showPage(button.dataset.go));
});

const initialPage = location.hash.replace('#', '');

showPage(
  ['home', 'gossip', 'lifestyle-advice', 'contact'].includes(initialPage)
    ? initialPage
    : 'home'
);

const messageBox = document.getElementById("message");

if (messageBox) {
  messageBox.addEventListener("input", () => {
    messageBox.style.height = "auto";
    messageBox.style.height = messageBox.scrollHeight + "px";
  });
}

const contactForm = document.getElementById("contact-form");

if (contactForm) {
  contactForm.addEventListener("submit", async event => {
    event.preventDefault();

    const status = document.getElementById("form-status");
    const submitButton = contactForm.querySelector('button[type="submit"]');
    const formData = new FormData(contactForm);


const message = {
  initials: formData.get("initials").trim(),
  country: formData.get("country").trim() || null,
  subject: formData.get("subject").trim(),
  category: formData.get("category"),
  message: formData.get("message").trim(),
  comments_enabled: formData.get("comments_enabled") === "on",
  status: "pending"
};


    if (!window.blogSupabase) {
      status.textContent = "Something went wrong. Please try again later.";
      return;
    }

    submitButton.disabled = true;
    status.textContent = "Sending your message...";

    try {
      const { error } = await window.blogSupabase
        .from("visitor_messages")
        .insert([message]);

      if (error) throw error;

      status.textContent = "Your message has been received! Thank you ♡";
      contactForm.reset();

      if (messageBox) {
        messageBox.style.height = "";
      }
    } catch (error) {
      console.error("Message submission error:", error);
      status.textContent = "Oops! Your message couldn't be sent. Please try again.";
    } finally {
      submitButton.disabled = false;
    }
  });
}


let accountUpdateNumber = 0;

async function updateAccountArea() {
  const accountArea = document.getElementById("account-area");

  if (!accountArea || !window.blogSupabase) return;

  const updateNumber = ++accountUpdateNumber;

  const { data } = await window.blogSupabase.auth.getSession();
  const session = data.session;

  let username = null;

  if (session) {
    const { data: profile } = await window.blogSupabase
      .from("profiles")
      .select("username")
      .eq("id", session.user.id)
      .maybeSingle();

    username = profile?.username || "member";
  }

  if (updateNumber !== accountUpdateNumber) return;

  accountArea.replaceChildren();

  if (!session) {
    const login = document.createElement("a");
    login.href = "login.html";
    login.className = "account-link";
    login.textContent = "Log in ♡";
    accountArea.appendChild(login);
    return;
  }

  const welcome = document.createElement("span");
  welcome.className = "account-welcome";
  welcome.textContent = "♡ Welcome, " + username;

  const logout = document.createElement("button");
  logout.className = "account-link";
  logout.textContent = "Log out";

  logout.addEventListener("click", async () => {
    const { error } = await window.blogSupabase.auth.signOut();

    if (error) {
      alert("Could not log out. Please try again.");
    }
  });

  accountArea.append(welcome, logout);
}

updateAccountArea();

window.blogSupabase.auth.onAuthStateChange(() => {
  updateAccountArea();
});


