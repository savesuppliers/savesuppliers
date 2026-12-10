const toggle = document.querySelector('.toggle');
const navigation = document.querySelector('#primary');
const mobile = matchMedia('(max-width:38rem)');

function setExpanded(expanded) {
  navigation.hidden = !expanded;
  toggle.setAttribute('aria-expanded', String(expanded));
}

toggle.classList.add('ready');
setExpanded(!mobile.matches);
mobile.addEventListener('change', () => setExpanded(!mobile.matches));
toggle.addEventListener('click', () => setExpanded(navigation.hidden));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mobile.matches && !navigation.hidden) {
    setExpanded(false);
    toggle.focus();
  }
});
