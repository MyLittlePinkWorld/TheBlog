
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
      ? "♡ GOSSIP ♡"
      : "♡ LIFESTYLE ADVICE ♡";

    const sparkle = document.createElement("span");
    sparkle.className = "bubble-sparkle";
    sparkle.textContent = "✧";
    bubbleTop.append(category, sparkle);

    const heading = document.createElement("h2");
    heading.className = "bubble-title";
    heading.textContent = post.subject;

    const message = post.message || "";
    const firstLine = message.split(/\r?\n/).find(line => line.trim()) || "";
    const excerpt = document.createElement("p");
    excerpt.className = "bubble-message post-excerpt";
    excerpt.textContent = firstLine.length > 150
      ? firstLine.slice(0, 147).trimEnd() + "…"
      : firstLine;

    const fullMessage = document.createElement("p");
    fullMessage.className = "bubble-message full-message";
    fullMessage.textContent = message;
    fullMessage.hidden = true;

    const readMore = document.createElement("button");
    readMore.type = "button";
    readMore.className = "read-more-button";
    readMore.textContent = "Read more ♡";
    readMore.hidden = message.length <= 150 && !/\r?\n/.test(message);

    readMore.addEventListener("click", () => {
      const opening = fullMessage.hidden;
      fullMessage.hidden = !opening;
      excerpt.hidden = opening;
      readMore.textContent = opening ? "Read less ♡" : "Read more ♡";
    });

    const divider = document.createElement("div");
    divider.className = "bubble-divider";

    const meta = document.createElement("div");
    meta.className = "bubble-meta";

    const author = document.createElement("span");
    author.textContent = "♡ " + (post.initials || "ANONYMOUS");

    if (post.country && post.country.trim()) {
      author.textContent += " · " + post.country.trim().toUpperCase();
    }

    const date = document.createElement("span");
    date.textContent = new Date(post.created_at).toLocaleDateString("en-GB");
    meta.append(author, date);

    const footer = document.createElement("div");
    footer.className = "bubble-footer";
    footer.textContent = "XOXO ♡";

    article.append(
      bubbleTop, heading, excerpt, fullMessage,
      readMore, divider, meta, footer
    );

    setupPostInteractions(article, post);
    return article;
  }

  function setupPostInteractions(article, post) {
    const supabase = window.blogSupabase;
    const area = document.createElement("section");
    area.className = "post-interactions";

    const actions = document.createElement("div");
    actions.className = "post-action-row";

    const likeButton = document.createElement("button");
    likeButton.type = "button";
    likeButton.className = "like-button";
    likeButton.setAttribute("aria-label", "Like this post");

    const likeCount = document.createElement("span");
    likeCount.className = "like-count";
    likeButton.append(document.createTextNode("♡ "), likeCount);
    actions.append(likeButton);

    let commentsToggle = null;
    let commentsPanel = null;
    let commentsLoaded = false;
    let loadComments = async () => {};
    let commentStatus = null;

    if (post.comments_enabled) {
      commentsToggle = document.createElement("button");
      commentsToggle.type = "button";
      commentsToggle.className = "comments-toggle";
      commentsToggle.setAttribute("aria-expanded", "false");
      commentsToggle.textContent = "♡ Comments";
      actions.append(commentsToggle);

      commentsPanel = document.createElement("div");
      commentsPanel.className = "comments-panel";
      commentsPanel.hidden = true;

      const list = document.createElement("div");
      list.className = "comments-list";

      const form = document.createElement("form");
      form.className = "comment-form";

      const input = document.createElement("textarea");
      input.placeholder = "Write a lovely comment…";
      input.maxLength = 1000;
      input.required = true;

      const submit = document.createElement("button");
      submit.type = "submit";
      submit.textContent = "Post ♡";

      commentStatus = document.createElement("p");
      commentStatus.className = "interaction-status";

      form.append(input, submit);
      commentsPanel.append(list, form, commentStatus);
      area.append(actions, commentsPanel);

      loadComments = async () => {
        list.replaceChildren();

        const { data, error } = await supabase
          .from("blog_comments")
          .select("id, username, content, created_at")
          .eq("post_id", post.id)
          .order("created_at", { ascending: true });

        if (error) {
          console.error("Could not load comments:", error);
          list.textContent = "Comments could not be loaded right now.";
          return;
        }

        if (!data || data.length === 0) {
          list.textContent = "No comments yet ♡";
          return;
        }

        data.forEach(comment => {
          const item = document.createElement("div");
          item.className = "comment-item";

          const name = document.createElement("strong");
          name.textContent = comment.username;

          const body = document.createElement("p");
          body.textContent = comment.content;

          item.append(name, body);
          list.append(item);
        });

        commentsToggle.textContent = `♡ Comments (${data.length})`;
      };

      commentsToggle.addEventListener("click", async () => {
        const opening = commentsPanel.hidden;
        commentsPanel.hidden = !opening;
        commentsToggle.setAttribute("aria-expanded", String(opening));

        if (opening && !commentsLoaded) {
          await loadComments();
          commentsLoaded = true;
        }
      });

      form.addEventListener("submit", async event => {
        event.preventDefault();

        const content = input.value.trim();
        if (!content) return;

        submit.disabled = true;
        commentStatus.textContent = "Sending…";

        try {
          const { data: sessionData, error: sessionError } =
            await supabase.auth.getSession();

          if (sessionError) throw sessionError;

          const session = sessionData.session;

          if (!session) {
            commentStatus.textContent = "Please log in to comment ♡";
            return;
          }

          const { data: profile, error: profileError } = await supabase
            .from("profiles")
            .select("username")
            .eq("id", session.user.id)
            .single();

          if (profileError) throw profileError;

          const { error: insertError } = await supabase
            .from("blog_comments")
            .insert({
              post_id: post.id,
              user_id: session.user.id,
              username: profile.username,
              content
            });

          if (insertError) throw insertError;

          input.value = "";
          commentStatus.textContent = "Comment posted! ♡";
          await loadComments();
          commentsLoaded = true;

        } catch (error) {
          console.error("Comment error details:", error);
          commentStatus.textContent =
            error.message || "Could not post comment. Please try again.";
        } finally {
          submit.disabled = false;
        }
      });

    } else {
      area.append(actions);
    }

    const likeStatus = document.createElement("span");
    likeStatus.className = "interaction-status like-status";
    area.append(likeStatus);
    article.append(area);

    async function refreshLikes() {
      const { data, error } = await supabase
        .from("blog_likes")
        .select("user_id")
        .eq("post_id", post.id);

      if (error) {
        console.error("Could not load likes:", error);
        likeCount.textContent = "0";
        return;
      }

      likeCount.textContent = String(data.length);

      const { data: sessionData } = await supabase.auth.getSession();
      const userId = sessionData.session?.user.id;
      const liked = Boolean(
        userId && data.some(item => item.user_id === userId)
      );

      likeButton.classList.toggle("liked", liked);
      likeButton.setAttribute("aria-pressed", String(liked));
      likeButton.firstChild.textContent = liked ? "♥ " : "♡ ";
    }

    likeButton.addEventListener("click", async () => {
      likeButton.disabled = true;
      likeStatus.textContent = "";

      try {
        const { data: sessionData, error: sessionError } =
          await supabase.auth.getSession();

        if (sessionError) throw sessionError;

        const session = sessionData.session;

        if (!session) {
          likeStatus.textContent = "Log in to like posts ♡";
          return;
        }

        const { data: existing, error: findError } = await supabase
          .from("blog_likes")
          .select("id")
          .eq("post_id", post.id)
          .eq("user_id", session.user.id)
          .maybeSingle();

        if (findError) throw findError;

        if (existing) {
          const { error } = await supabase
            .from("blog_likes")
            .delete()
            .eq("id", existing.id);

          if (error) throw error;
        } else {
          const { error } = await supabase
            .from("blog_likes")
            .insert({
              post_id: post.id,
              user_id: session.user.id
            });

          if (error) throw error;
        }

        await refreshLikes();

      } catch (error) {
        console.error("Like error:", error);
        likeStatus.textContent = error.message || "Could not update like.";
      } finally {
        likeButton.disabled = false;
      }
    });

    refreshLikes();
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

      if (messageBox) messageBox.style.height = "";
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
    if (error) alert("Could not log out. Please try again.");
  });

  accountArea.append(welcome, logout);
}

updateAccountArea();

if (window.blogSupabase) {
  window.blogSupabase.auth.onAuthStateChange(() => {
    updateAccountArea();
  });
}
