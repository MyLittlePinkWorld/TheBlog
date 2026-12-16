const navLinks = document.querySelectorAll('.nav-link[data-page]');
const pageViews = document.querySelectorAll('.page-view');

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


navLinks.forEach(link => link.addEventListener('click', event => {
  event.preventDefault();
  showPage(link.dataset.page);
}));

document.querySelectorAll('[data-go]').forEach(button => {
  button.addEventListener('click', () => showPage(button.dataset.go));
});

const initialPage = location.hash.replace('#', '');
showPage(['home','gossip','lifestyle-advice','contact'].includes(initialPage) ? initialPage : 'home');
const messageBox = document.getElementById("message");

if (messageBox) {
  messageBox.addEventListener("input", () => {
    messageBox.style.height = "auto";
    messageBox.style.height = messageBox.scrollHeight + "px";
  });
}
const contactForm = document.getElementById("contact-form");

if (contactForm) {
  contactForm.addEventListener("submit", async (event) => {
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
  
async function loadPublishedPosts() {
  const gossipContainer = document.getElementById("gossip-posts");
  const lifestyleContainer = document.getElementById("lifestyle-posts");

  if (!window.blogSupabase || !gossipContainer || !lifestyleContainer) {
    console.error("Blog containers or Supabase connection missing.");
    return;
  }

  gossipContainer.textContent = "Loading stories...";
  lifestyleContainer.textContent = "Loading advice...";

  const { data, error } = await window.blogSupabase
    .from("visitor_messages")
    .select("id, subject, category, message, initials, created_at")
    .eq("status", "approved")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Could not load published posts:", error);
    gossipContainer.textContent = "Stories couldn't be loaded.";
    lifestyleContainer.textContent = "Advice couldn't be loaded.";
    return;
  }

  gossipContainer.replaceChildren();
  lifestyleContainer.replaceChildren();

  function createPost(post) {
    const article = document.createElement("article");
    article.className = "editorial-card";

    const category = document.createElement("p");
    category.className = "post-category";
    category.textContent = post.category === "gossip"
      ? "GOSSIP"
      : "LIFESTYLE ADVICE";

    const heading = document.createElement("h2");
    heading.textContent = post.subject;

    const paragraph = document.createElement("p");
    paragraph.className = "message-text";
    paragraph.textContent = post.message;

    const author = document.createElement("p");
    author.className = "post-category";
    author.textContent = "Submitted by " + post.initials;

    const date = document.createElement("p");
    date.className = "post-category";
    date.textContent = new Date(post.created_at).toLocaleDateString();

    article.append(category, heading, paragraph, author, date);

    return article;
  }

  data.forEach(post => {
    if (post.category === "gossip") {
      gossipContainer.appendChild(createPost(post));
    }

    if (post.category === "lifestyle_advice") {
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

