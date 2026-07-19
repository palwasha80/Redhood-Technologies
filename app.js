/* ==========================================================================
   Redhood Technologies Portfolio Site Javascript Logic
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================
       1. Custom Cursor Background Glow (Desktop only)
       ========================================================== */
    const cursorGlow = document.getElementById('cursor-glow');
    let mouseX = 0;
    let mouseY = 0;
    let currentX = 0;
    let currentY = 0;

    if (window.matchMedia('(pointer: fine)').matches) {
        window.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
        });

        // Smooth cursor glow tracking using linear interpolation (lerp)
        const updateCursor = () => {
            const ease = 0.08;
            currentX += (mouseX - currentX) * ease;
            currentY += (mouseY - currentY) * ease;
            
            cursorGlow.style.left = `${currentX}px`;
            cursorGlow.style.top = `${currentY}px`;
            
            requestAnimationFrame(updateCursor);
        };
        updateCursor();
    } else {
        cursorGlow.style.display = 'none';
    }

    /* ==========================================================
       2. Sticky Header scroll styling & Mobile navigation
       ========================================================== */
    const navbar = document.getElementById('navbar');
    const menuToggle = document.getElementById('menu-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            const isOpen = navMenu.classList.contains('active');
            navMenu.classList.toggle('active');
            menuToggle.setAttribute('aria-expanded', !isOpen);
            document.body.classList.toggle('no-scroll');
        });
    }

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
            document.body.classList.remove('no-scroll');
        });
    });

    /* ==========================================================
       3. Light / Dark Theme Toggle Logic
       ========================================================== */
    const themeToggleBtn = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;

    // Check cached theme selection or browser system preferences
    const cachedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    const setInitialTheme = () => {
        if (cachedTheme) {
            htmlElement.setAttribute('data-theme', cachedTheme);
        } else if (systemPrefersDark) {
            htmlElement.setAttribute('data-theme', 'dark');
        } else {
            htmlElement.setAttribute('data-theme', 'light');
        }
    };
    setInitialTheme();

    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = htmlElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        htmlElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
    });

    /* ==========================================================
       4. Intersection Observer for Scroll Reveals
       ========================================================== */
    const revealElements = document.querySelectorAll('.reveal');
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));

    /* ==========================================================
       5. Animated Stats Counter Logic
       ========================================================== */
    const statNumbers = document.querySelectorAll('.stat-num');
    let statsAnimated = false;

    const animateStats = () => {
        statNumbers.forEach(stat => {
            const target = parseInt(stat.getAttribute('data-target'), 10);
            let count = 0;
            const duration = 1500; // ms
            const stepTime = Math.max(Math.floor(duration / target), 12);
            
            const timer = setInterval(() => {
                count += Math.ceil(target / 80);
                if (count >= target) {
                    count = target;
                    clearInterval(timer);
                }
                
                // Format units according to the target value
                if (stat.getAttribute('data-target') === '99') {
                    stat.textContent = `${count}%`;
                } else if (stat.getAttribute('data-target') === '8') {
                    stat.textContent = `${count}`;
                } else {
                    stat.textContent = `${count}+`;
                }
            }, stepTime);
        });
    };

    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !statsAnimated) {
                animateStats();
                statsAnimated = true;
            }
        });
    }, { threshold: 0.25 });

    const statsSection = document.querySelector('.stats-section');
    if (statsSection) statsObserver.observe(statsSection);

    /* ==========================================================
       6. Portfolio Filters
       ========================================================== */
    const filterButtons = document.querySelectorAll('.filter-btn');
    const portfolioItems = document.querySelectorAll('.portfolio-item');

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            const filterValue = button.getAttribute('data-filter');

            portfolioItems.forEach(item => {
                item.style.opacity = '0';
                item.style.transform = 'scale(0.95)';
                
                setTimeout(() => {
                    if (filterValue === 'all' || item.getAttribute('data-category') === filterValue) {
                        item.classList.remove('hidden');
                        setTimeout(() => {
                            item.style.opacity = '1';
                            item.style.transform = 'scale(1)';
                        }, 50);
                    } else {
                        item.classList.add('hidden');
                    }
                }, 300);
            });
        });
    });

    /* ==========================================================
       7. Case Study Lightbox Modal (Details Inject)
       ========================================================== */
    const projectModal = document.getElementById('project-modal');
    const modalClose = document.getElementById('modal-close');
    const modalImg = document.getElementById('modal-img');
    const modalTag = document.getElementById('modal-tag');
    const modalTitle = document.getElementById('modal-title');
    const modalChallenge = document.getElementById('modal-challenge');
    const modalSolution = document.getElementById('modal-solution');
    const modalResults = document.getElementById('modal-results');
    const viewProjectButtons = document.querySelectorAll('.view-project-btn');

    // Case Study Challenge/Solution/Results Database
    const projectDatabase = {
        'assets/saas_dashboard.jpg': {
            tag: 'SaaS Dashboard',
            title: 'Aether Analytics Platform',
            challenge: 'Sluggish dashboard rendering speed coupled with a confusing telemetry visualization flow resulted in high customer drop-offs during trial phases.',
            solution: 'Forged a custom analytics grid utilizing client-side caching optimizations and clean Syne typography layouts, streamlining visual user priorities.',
            results: 'Lighthouse score reached 98% and overall user trial activation rates registered a 340% increase.'
        },
        'assets/ecommerce_store.jpg': {
            tag: 'E-Commerce storefront',
            title: 'Volt Luxury Apparel',
            challenge: 'High checkout cart abandonment on mobile screens caused by multi-stage forms and lagging performance assets.',
            solution: 'Replaced multi-step funnels with a single-screen checkout panel, implemented next-generation image loading techniques, and cleaned up whitespace constraints.',
            results: 'Conversion rate stabilized at an industry-leading 4.8%, with overall page weight reduced by 60%.'
        },
        'assets/startup_website.jpg': {
            tag: 'Startup Landing Page',
            title: 'Krypton Cyber Security',
            challenge: 'Poor indexing values on Google and low visual credibility scores led to low lead volumes in a competitive market segment.',
            solution: 'Engineered a highly semantic layouts block, integrated sleek interactive SVG animations, and added a custom ROI tool to increase engagement time.',
            results: 'Secured top Google Search ranks, with interaction-ready load speeds under 0.8 seconds.'
        }
    };

    viewProjectButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const card = btn.closest('.portfolio-item');
            const imgPath = card.querySelector('.portfolio-image').getAttribute('src');
            const data = projectDatabase[imgPath];

            if (data) {
                modalImg.setAttribute('src', imgPath);
                modalTag.textContent = data.tag;
                modalTitle.textContent = data.title;
                modalChallenge.textContent = data.challenge;
                modalSolution.textContent = data.solution;
                modalResults.textContent = data.results;
                
                projectModal.classList.add('active');
                projectModal.setAttribute('aria-hidden', 'false');
                document.body.classList.add('no-scroll');
            }
        });
    });

    const closeModal = () => {
        projectModal.classList.remove('active');
        projectModal.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('no-scroll');
    };

    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (projectModal) {
        projectModal.addEventListener('click', (e) => {
            if (e.target === projectModal) closeModal();
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && projectModal.classList.contains('active')) {
            closeModal();
        }
    });

    /* ==========================================================
       8. FAQ Accordion Toggle Logic
       ========================================================== */
    const faqQuestions = document.querySelectorAll('.faq-question');

    faqQuestions.forEach(btn => {
        btn.addEventListener('click', () => {
            const item = btn.closest('.faq-item');
            const isActive = item.classList.contains('active');

            // Close all items
            document.querySelectorAll('.faq-item').forEach(i => {
                i.classList.remove('active');
                i.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
            });

            // Toggle selected item
            if (!isActive) {
                item.classList.add('active');
                btn.setAttribute('aria-expanded', 'true');
            }
        });
    });

    /* ==========================================================
       9. Floating Controls (Back to Top show/hide)
       ========================================================== */
    const backToTopBtn = document.getElementById('back-to-top');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 300) {
            backToTopBtn.classList.add('active');
        } else {
            backToTopBtn.classList.remove('active');
        }
    });

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    /* ==========================================================
       10. ROI Calculator Logic
       ========================================================== */
    const trafficSlider = document.getElementById('traffic-slider');
    const conversionSlider = document.getElementById('conversion-slider');
    const aovSlider = document.getElementById('aov-slider');

    const trafficBubble = document.getElementById('traffic-bubble');
    const conversionBubble = document.getElementById('conversion-bubble');
    const aovBubble = document.getElementById('aov-bubble');

    const currentRevDisplay = document.getElementById('current-rev-display');
    const redhoodRevDisplay = document.getElementById('redhood-rev-display');
    const revenueLiftVal = document.getElementById('revenue-lift-val');

    const currentBarFill = document.querySelector('.current-bar-fill');
    const redhoodBarFill = document.querySelector('.redhood-bar-fill');

    const formatCurrency = (val) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            maximumFractionDigits: 0
        }).format(val);
    };

    const updateCalculator = () => {
        const traffic = parseInt(trafficSlider.value, 10);
        const currentRate = parseFloat(conversionSlider.value);
        const aov = parseInt(aovSlider.value, 10);

        trafficBubble.textContent = traffic.toLocaleString('en-US');
        conversionBubble.textContent = `${currentRate}%`;
        aovBubble.textContent = `$${aov}`;

        // Redhood Conversion Rate Uplift target formula
        const redhoodRate = Math.min(8.0, Math.max(2.8, currentRate * 1.8));

        const currentRevenue = traffic * (currentRate / 100) * aov;
        const redhoodRevenue = traffic * (redhoodRate / 100) * aov;
        const revenueLift = redhoodRevenue - currentRevenue;

        currentRevDisplay.textContent = formatCurrency(currentRevenue);
        redhoodRevDisplay.textContent = formatCurrency(redhoodRevenue);
        revenueLiftVal.textContent = formatCurrency(revenueLift);

        const maxVal = Math.max(redhoodRevenue, 1000);
        const currentPercent = (currentRevenue / maxVal) * 100;
        const redhoodPercent = (redhoodRevenue / maxVal) * 100;

        currentBarFill.style.width = `${Math.max(currentPercent, 5)}%`;
        redhoodBarFill.style.width = `${redhoodPercent}%`;
    };

    if (trafficSlider && conversionSlider && aovSlider) {
        [trafficSlider, conversionSlider, aovSlider].forEach(slider => {
            slider.addEventListener('input', updateCalculator);
        });
        updateCalculator();
    }

    /* ==========================================================
       11. Contact Form Budget Selection & Simulation
       ========================================================== */
    const budgetButtons = document.querySelectorAll('.budget-btn');
    let selectedBudget = 'PKR 150k - 500k'; // Default

    budgetButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            budgetButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedBudget = btn.getAttribute('data-budget');
        });
    });

    const contactForm = document.getElementById('contact-form');
    const formContainer = document.getElementById('form-container');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const submitBtn = document.getElementById('submit-btn');
            
            submitBtn.disabled = true;
            submitBtn.innerHTML = `
                <svg class="spinner" width="20" height="20" viewBox="0 0 50 50" style="animation: spin 1s linear infinite; margin-right: 8px;">
                    <circle cx="25" cy="25" r="20" fill="none" stroke="currentColor" stroke-width="5" stroke-dasharray="80, 200"></circle>
                </svg>
                <span>Processing Blueprint Request...</span>
            `;

            const style = document.createElement('style');
            style.innerHTML = `@keyframes spin { 100% { transform: rotate(360deg); } }`;
            document.head.appendChild(style);

            const name = document.getElementById('form-name').value;
            const email = document.getElementById('form-email').value;

            setTimeout(() => {
                formContainer.innerHTML = `
                    <div class="form-success-container fade-in">
                        <div class="success-icon-wrapper">
                            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                                <polyline points="20 6 9 17 4 12"></polyline>
                            </svg>
                        </div>
                        <h3>Blueprint Request Sent!</h3>
                        <p>Thank you, <strong>${name}</strong>. We've received your brief and budget preference of <strong>${selectedBudget}</strong>. Our core design team will contact you at <strong>${email}</strong> in under 12 hours with a preliminary landing concept.</p>
                    </div>
                `;
            }, 1500);
        });
    }
});
