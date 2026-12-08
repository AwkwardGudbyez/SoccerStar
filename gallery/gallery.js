const jump = document.querySelector('#jump-select');
jump.addEventListener('change', () => {
  const section = document.getElementById(jump.value);
  if (section) section.scrollIntoView();
});

const viewer = document.querySelector('#viewer');
document.querySelector('main').addEventListener('click', event => {
  const link = event.target.closest('.shot a');
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const caption = link.closest('figure').querySelector('figcaption').textContent;
  document.querySelector('#viewer-title').textContent = caption;
  const image = document.querySelector('#viewer-image');
  image.src = link.href;
  image.alt = caption;
  document.querySelector('#save-photo').href = link.href;
  viewer.showModal();
});
