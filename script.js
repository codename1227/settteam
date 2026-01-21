document.addEventListener('DOMContentLoaded', () => {

    /* --- 1. Mobile Menu Logic --- */
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');

    if (mobileBtn) {
        mobileBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');

            // Inline styles for mobile menu toggle (matches previous logic)
            if (navLinks.classList.contains('active')) {
                Object.assign(navLinks.style, {
                    display: 'flex',
                    flexDirection: 'column',
                    position: 'absolute',
                    top: '80px',
                    left: '0',
                    width: '100%',
                    background: '#050505',
                    padding: '20px',
                    borderBottom: '1px solid #333'
                });
            } else {
                navLinks.style = ''; // Reset
            }
        });
    }

    // Close menu when clicking a link
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            if (navLinks && navLinks.classList.contains('active')) {
                navLinks.classList.remove('active');
                navLinks.style = '';
            }
        });
    });


    /* --- 2. Smooth Scrolling --- */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            // Handle cross-page hash links logic if needed, but for same page:
            const target = document.querySelector(targetId);
            if (target) {
                const headerOffset = 80;
                const elementPosition = target.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: "smooth"
                });
            }
        });
    });


    /* --- 3. FAQ Accordion --- */
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        question.addEventListener('click', () => {
            const isActive = item.classList.contains('active');

            // Close others
            faqItems.forEach(other => {
                other.classList.remove('active');
                const icon = other.querySelector('i');
                if (icon) {
                    icon.classList.remove('fa-minus');
                    icon.classList.add('fa-plus');
                }
            });

            // Toggle current
            if (!isActive) {
                item.classList.add('active');
                const icon = item.querySelector('i');
                if (icon) {
                    icon.classList.remove('fa-plus');
                    icon.classList.add('fa-minus');
                }
            }
        });
    });


    /* --- 4. Flashy Scroll Animations (AOS) --- */

    // Helper to setup animation classes
    const setupAnimation = (elements, animationClass = 'fade-up', stagger = false) => {
        elements.forEach((el, index) => {
            el.classList.add('aos-hidden'); // Hide initially
            el.classList.add(animationClass); // Set animation type

            if (stagger) {
                // Add delay classes based on index (loop 1-6)
                const delay = ((index % 6) + 1) * 100; // 100ms, 200ms...
                el.classList.add(`delay-${delay}`);
            }
        });
    };

    // Auto-detect and setup elements

    // Hero Content
    setupAnimation(document.querySelectorAll('.hero-content > *'), 'fade-up', true);

    // Section Titles
    setupAnimation(document.querySelectorAll('.section-title'), 'zoom-in');

    // Service Cards
    setupAnimation(document.querySelectorAll('.service-card'), 'fade-up', true);

    // Check points / Intro text
    setupAnimation(document.querySelectorAll('.intro-text p'), 'fade-right', true);
    setupAnimation(document.querySelectorAll('.check-list li'), 'fade-right', true);

    // Notices
    setupAnimation(document.querySelectorAll('.notice-card'), 'fade-up', true);
    setupAnimation(document.querySelectorAll('.notice-card-page'), 'fade-up', true);

    // Reviews
    setupAnimation(document.querySelectorAll('.review-card-highlight'), 'zoom-in');

    // Price Rows (Staggered entry from left)
    setupAnimation(document.querySelectorAll('.price-row'), 'fade-left', true);

    // Logic to trigger animations
    const observerOptions = {
        threshold: 0.15, // Trigger when 15% visible
        rootMargin: "0px 0px -50px 0px" // Trigger slightly before bottom
    };

    const animateObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                el.classList.remove('aos-hidden');
                el.classList.add('aos-animate');
                observer.unobserve(el); // Run once
            }
        });
    }, observerOptions);

    // Observe all setup elements
    document.querySelectorAll('.aos-hidden').forEach(el => {
        animateObserver.observe(el);
    });

});
