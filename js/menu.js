// A chosen place closes the menu. Opening, Esc and a tap beside it need no script.
const menu = document.getElementById('navigation');
menu.addEventListener('click', event => event.target.closest('a') && menu.hidePopover());
