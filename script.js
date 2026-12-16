// The primary navigation lives inside the flip-phone's mini website.





// Flip-phone mini website navigation
const miniContent = {
  home: ["Welcome, darling.", "A little corner of the internet."],
  blog: ["The latest stories", "Fresh posts, favorites and little things worth sharing."],
  life: ["The good life", "Beauty, style and everyday inspiration."],
  about: ["About the girl", "A little introduction. More soon, xoxo."],
  contact: ["Get in touch", "Send a note, a question or a little tip."]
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
  miniNotice.hidden = true;
  miniNotice.classList.remove('has-new');
}

miniTabs.forEach(tab => {
  tab.addEventListener('click', () => showPhonePage(tab.dataset.page));
});

document.querySelectorAll('.phone-key, .phone-softkey').forEach(key => {
  key.addEventListener('click', () => {
    const action = key.dataset.action;
    if (action === 'new') {
      miniNotice.hidden = false;
      miniNotice.textContent = 'NEW POST • XOXO';
      miniNotice.classList.add('has-new');
      miniTitle.textContent = 'You have news.';
      miniCopy.textContent = 'There is a new post waiting for you.';
      return;
    }
    if (action === 'back') {
      showPhonePage('home');
      return;
    }
    showPhonePage(action);
  });
});
