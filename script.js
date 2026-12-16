const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.navigation');

menuButton.addEventListener('click', () => {
  const isOpen = navigation.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
});

document.querySelectorAll('.nav-link').forEach((link) => {
  link.addEventListener('click', () => {
    document.querySelectorAll('.nav-link').forEach((item) => item.classList.remove('active'));
    link.classList.add('active');
    navigation.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
  });
});


// Flip-phone mini website interactions
const miniContent = {
  home: ["Welcome, darling ♡", "A little space for the latest favorites, thoughts & pretty things."],
  blog: ["Latest gossip ✦", "Read the newest stories, little obsessions and things worth sharing."],
  lifestyle: ["The good life ♡", "Beauty finds, outfits, playlists and everyday main-character moments."],
  about: ["Who is she? ☆", "A little about the girl behind the blog. More soon, xoxo."],
  contact: ["Send a little note 💌", "Got a question or a tip? The inbox is always open."]
};
const miniTitle = document.querySelector('#miniTitle');
const miniCopy = document.querySelector('#miniCopy');
const miniNotice = document.querySelector('#miniNotice');
const miniTabs = document.querySelectorAll('.mini-tab');

function showPhonePage(page) {
  const content = miniContent[page] || miniContent.home;
  miniTitle.textContent = content[0];
  miniCopy.textContent = content[1];
  miniTabs.forEach(tab => tab.classList.toggle('active', tab.dataset.page === page));
  miniNotice.classList.remove('has-new');
  miniNotice.textContent = page === 'blog' ? '♡ You are reading the blog' : '♡ You are all caught up!';
}

miniTabs.forEach(tab => tab.addEventListener('click', () => showPhonePage(tab.dataset.page)));

document.querySelectorAll('.phone-key, .phone-softkey').forEach(key => {
  key.addEventListener('click', () => {
    const action = key.dataset.action;
    if (action === 'new') {
      miniNotice.textContent = '✦ NEW POST! A fresh story just dropped. XOXO';
      miniNotice.classList.add('has-new');
      miniTitle.textContent = 'You have mail! ♡';
      miniCopy.textContent = 'There is something new on the blog. Tap BLOG to read it.';
      return;
    }
    if (action === 'back') {
      showPhonePage('home');
      return;
    }
    showPhonePage(action);
  });
});

document.querySelector('#miniRead').addEventListener('click', () => {
  showPhonePage('blog');
  miniNotice.textContent = '✦ Opening the latest story...';
});
