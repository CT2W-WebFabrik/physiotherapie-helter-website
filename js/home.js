const mobileToggle = document.getElementById('mobileToggle');
const navLinks = document.getElementById('navLinks');
function setMenu(open) {
    navLinks.classList.toggle('open', open);
    mobileToggle.classList.toggle('active', open);
    mobileToggle.setAttribute('aria-expanded', open);
    mobileToggle.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
    document.body.style.overflow = open ? 'hidden' : '';
}
mobileToggle.addEventListener('click', () => setMenu(!navLinks.classList.contains('open')));
navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
        setMenu(false);
        mobileToggle.focus();
    }
});

const navbar = document.getElementById('navbar');
const backToTop = document.getElementById('backToTop');
let ticking = false;
window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
        navbar.classList.toggle('scrolled', window.scrollY > 50);
        backToTop.classList.toggle('show', window.scrollY > 500);
        ticking = false;
    });
}, { passive: true });
backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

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

const fadeObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            fadeObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
document.querySelectorAll('.fade-in').forEach(el => fadeObserver.observe(el));

const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const link = navLinks.querySelector(`a[href="#${entry.target.id}"]`);
        navLinks.querySelectorAll('a').forEach(a => a.classList.toggle('active', a === link));
    });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section[id]').forEach(section => navObserver.observe(section));
