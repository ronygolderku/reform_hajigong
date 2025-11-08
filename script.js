// Small scroll-reveal and improved internal-link smooth scrolling
(function () {
    const reveals = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                obs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    reveals.forEach(r => observer.observe(r));

    // Enhance internal anchor clicks so they update the URL without jumpiness
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', function (e) {
            const id = this.getAttribute('href').slice(1);
            const target = document.getElementById(id);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth' });
                try { history.replaceState(null, '', '#' + id); } catch (e) { }
            }
        });
    });
})();

// Toggle navigation color mode based on whether it's over the hero or page content
(function () {
    const nav = document.getElementById('site-nav');
    const hero = document.querySelector('header.hero');
    if (!nav || !hero) return;

    function updateNavMode() {
        const heroRect = hero.getBoundingClientRect();
        // If bottom of hero is above the nav's bottom threshold, switch to light mode
        if (heroRect.bottom <= (nav.clientHeight + 8)) {
            nav.classList.remove('nav-dark');
            nav.classList.add('nav-light');
        } else {
            nav.classList.remove('nav-light');
            nav.classList.add('nav-dark');
        }
    }

    // Initial check and event listeners
    updateNavMode();
    window.addEventListener('scroll', updateNavMode, { passive: true });
    window.addEventListener('resize', updateNavMode);
})();

// Active nav link highlighting based on scroll position
(function () {
    const nav = document.getElementById('site-nav');
    if (!nav) return;
    const links = Array.from(nav.querySelectorAll('a[href^="#"]'));
    const sections = links.map(l => document.getElementById(l.getAttribute('href').slice(1))).filter(Boolean);
    if (sections.length === 0) return;

    const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const id = entry.target.id;
            const link = links.find(l => l.getAttribute('href') === '#' + id);
            if (!link) return;
            if (entry.isIntersecting && entry.intersectionRatio > 0.38) {
                links.forEach(a => a.classList.remove('active'));
                link.classList.add('active');
            }
        });
    }, { threshold: [0.38, 0.6, 0.9] });

    sections.forEach(s => io.observe(s));
    // fallback: set first active on load
    if (!nav.querySelector('a.active')) links[0].classList.add('active');
})();

// Volunteer Form Submission Handler
(function () {
    const form = document.getElementById('volunteer-form');
    const statusMsg = document.querySelector('.form-status');

    if (form) {
        form.addEventListener('submit', async function (e) {
            e.preventDefault();

            const formData = new FormData(form);
            const submitBtn = form.querySelector('.submit-btn');
            const originalBtnText = submitBtn.textContent;

            // Disable button and show loading
            submitBtn.disabled = true;
            submitBtn.textContent = 'Submitting...';
            statusMsg.textContent = '';
            statusMsg.className = 'form-status';

            try {
                // Send to Formspree (which forwards to aminul83.01@gmail.com)
                const response = await fetch('https://formspree.io/f/xyzypqrl', {
                    method: 'POST',
                    body: formData,
                    headers: {
                        'Accept': 'application/json'
                    }
                });

                if (response.ok) {
                    statusMsg.textContent = '✅ Thank you! Your application has been submitted successfully.';
                    statusMsg.className = 'form-status success';
                    form.reset();
                } else {
                    throw new Error('Form submission failed');
                }
            } catch (error) {
                statusMsg.textContent = '❌ Sorry, there was an error. Please try again or email us directly at aminul83.01@gmail.com';
                statusMsg.className = 'form-status error';
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = originalBtnText;
            }
        });
    }
})();
