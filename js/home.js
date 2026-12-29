function setupDisclosure(buttons, onToggle) {
    buttons.forEach(btn => btn.addEventListener('click', e => {
        e.stopPropagation();
        const wasOpen = btn.getAttribute('aria-expanded') === 'true';
        buttons.forEach(other => {
            other.setAttribute('aria-expanded', 'false');
            onToggle(other, false);
        });
        btn.setAttribute('aria-expanded', !wasOpen);
        onToggle(btn, !wasOpen);
    }));
}
const serviceButtons = document.querySelectorAll('.service-more');
setupDisclosure(serviceButtons, (btn, open) =>
    document.getElementById(btn.getAttribute('aria-controls')).classList.toggle('open', open));
document.querySelectorAll('.service-card').forEach(card => card.addEventListener('click', e => {
    if (!e.target.closest('a, .service-detail')) card.querySelector('.service-more').click();
}));
setupDisclosure(document.querySelectorAll('.faq-question'), (btn, open) =>
    btn.closest('.faq-item').classList.toggle('open', open));
