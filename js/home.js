// The links and disclosures also work without this location indicator.
const links = document.querySelectorAll('.destinations a[href^="#"]');
function indicateLocation() {
    for (const link of links) {
        if (link.hash === location.hash) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
    }
}
window.addEventListener('hashchange', indicateLocation);
indicateLocation();
