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
