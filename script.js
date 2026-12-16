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
  home: ["Welcome, darling ♡", "Your little corner for pretty things, daily life and the latest posts."],
  blog: ["The latest ✦", "New stories, current favorites and things worth talking about."],
  life: ["The good life ♡", "Beauty, outfits, playlists and everyday main-character moments."],
  about: ["A little about me", "The girl behind the blog. Stay curious, darling."],
  contact: ["Send a little note", "Questions, ideas or gossip? Leave a little message."]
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
  miniNotice.textContent = '♡ all caught up';
}

miniTabs.forEach(tab => tab.addEventListener('click', () => showPhonePage(tab.dataset.page)));

document.querySelectorAll('.phone-key, .phone-softkey').forEach(key => {
  key.addEventListener('click', () => {
    const action = key.dataset.action;
    if (action === 'new') {
      miniNotice.textContent = '✦ NEW POST! Tap BLOG for the latest.';
      miniNotice.classList.add('has-new');
      miniTitle.textContent = 'You have news! ♡';
      miniCopy.textContent = 'A fresh post just landed. Go to BLOG to read it.';
      return;
    }
    if (action === 'back') {
      showPhonePage('home');
      return;
    }
    showPhonePage(action);
  });
});
