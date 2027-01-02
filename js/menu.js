const menu = document.getElementById('navigation');
menu.addEventListener('click', event => event.target.closest('a') && menu.hidePopover());
