/* main.js - Global Interactions, Validation Helpers & Animations */

window.AariUtils = {
    /**
     * Validate a 10-digit Indian mobile number, allowing optional +91, 91, or leading 0.
     */
    isValidIndianMobile(value) {
        let cleaned = String(value || '').trim().replace(/[\s()-]/g, '');
        if (cleaned.startsWith('+91')) {
            cleaned = cleaned.slice(3);
        } else if (cleaned.length === 12 && cleaned.startsWith('91')) {
            cleaned = cleaned.slice(2);
        } else if (cleaned.length === 11 && cleaned.startsWith('0')) {
            cleaned = cleaned.slice(1);
        }
        return /^[6-9]\d{9}$/.test(cleaned);
    },

    /**
     * Bind real-time field validation and submission handling to a form.
     */
    bindFormValidation(form, fields, onValidSubmit) {
        if (!form) return;

        const showError = (fieldKey, message) => {
            const fieldGroup = fields[fieldKey].input.parentElement;
            fieldGroup.classList.add('has-error');
            let errorEl = fieldGroup.querySelector('.error-message');
            if (!errorEl) {
                errorEl = document.createElement('span');
                errorEl.className = 'error-message';
                fieldGroup.appendChild(errorEl);
            }
            errorEl.textContent = message;
        };

        const clearError = (fieldKey) => {
            const fieldGroup = fields[fieldKey].input.parentElement;
            fieldGroup.classList.remove('has-error');
        };

        Object.keys(fields).forEach(key => {
            const field = fields[key];
            if (!field.input) return;

            field.input.addEventListener('blur', () => {
                if (!field.validate(field.input.value)) {
                    showError(key, field.errorMsg);
                } else {
                    clearError(key);
                }
            });

            field.input.addEventListener('input', () => {
                if (field.validate(field.input.value)) {
                    clearError(key);
                }
            });
        });

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            let isValid = true;

            Object.keys(fields).forEach(key => {
                const field = fields[key];
                if (!field.input) return;
                if (!field.validate(field.input.value)) {
                    showError(key, field.errorMsg);
                    isValid = false;
                } else {
                    clearError(key);
                }
            });

            if (isValid) {
                onValidSubmit();
            }
        });
    },

    /**
     * Open WhatsApp synchronously inside user gesture and show an inline status fallback.
     */
    openWhatsAppWithStatus(form, whatsappUrl, messageText) {
        const submitBtn = form.querySelector('button[type="submit"]');
        window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

        let statusEl = form.querySelector('.form-status');
        if (!statusEl) {
            statusEl = document.createElement('div');
            statusEl.className = 'form-status';
            statusEl.setAttribute('role', 'status');
            statusEl.setAttribute('aria-live', 'polite');
            form.appendChild(statusEl);
        }

        statusEl.textContent = '';
        const textNode = document.createTextNode(`${messageText} `);
        const fallbackLink = document.createElement('a');
        fallbackLink.href = whatsappUrl;
        fallbackLink.target = '_blank';
        fallbackLink.rel = 'noopener noreferrer';
        fallbackLink.textContent = 'Click here if WhatsApp did not open';
        statusEl.appendChild(textNode);
        statusEl.appendChild(fallbackLink);
        statusEl.classList.add('active');

        if (submitBtn) {
            const originalText = submitBtn.innerHTML;
            submitBtn.disabled = true;
            submitBtn.classList.add('is-submitting');
            submitBtn.innerHTML = '<i class="fab fa-whatsapp"></i> Opening WhatsApp...';

            setTimeout(() => {
                submitBtn.disabled = false;
                submitBtn.classList.remove('is-submitting');
                submitBtn.innerHTML = originalText;
            }, 1500);
        }

        form.reset();
    },

    /**
     * Initialize an exclusive accordion with keyboard and resize support.
     */
    initExclusiveAccordion({ itemSelector, triggerSelector, bodySelector, openFirst = false }) {
        const items = document.querySelectorAll(itemSelector);
        if (items.length === 0) return;

        const setItemState = (item, open) => {
            const trigger = item.querySelector(triggerSelector);
            const body = item.querySelector(bodySelector);
            if (!trigger || !body) return;

            item.classList.toggle('active', open);
            trigger.setAttribute('aria-expanded', String(open));
            body.style.maxHeight = open ? `${body.scrollHeight}px` : '0px';
        };

        items.forEach(item => {
            const trigger = item.querySelector(triggerSelector);
            const body = item.querySelector(bodySelector);
            if (!trigger || !body) return;

            trigger.setAttribute('tabindex', '0');
            trigger.setAttribute('role', 'button');
            trigger.setAttribute('aria-expanded', 'false');

            const toggleItem = () => {
                const willOpen = !item.classList.contains('active');
                items.forEach(other => {
                    if (other !== item && other.classList.contains('active')) {
                        setItemState(other, false);
                    }
                });
                setItemState(item, willOpen);
            };

            trigger.addEventListener('click', toggleItem);
            trigger.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleItem();
                }
            });
        });

        if (openFirst) {
            setItemState(items[0], true);
        }

        window.addEventListener('resize', () => {
            items.forEach(item => {
                if (item.classList.contains('active')) {
                    const body = item.querySelector(bodySelector);
                    if (body) body.style.maxHeight = `${body.scrollHeight}px`;
                }
            });
        });
    }
};

document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
    initMobileNav();
    initScrollReveal();
    initContactValidation();
    initCursor();
});

// 1. Sticky Header Scroll Effect
function initNavbar() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;

    const handleScroll = () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
}

// 2. Mobile Navigation Toggle
function initMobileNav() {
    const navToggle = document.querySelector('.nav-toggle');
    const navLinks = document.querySelector('.nav-links');
    const links = document.querySelectorAll('.nav-links a');

    if (!navToggle || !navLinks) return;

    const setMenuOpen = (open) => {
        navToggle.classList.toggle('active', open);
        navLinks.classList.toggle('active', open);
        navToggle.setAttribute('aria-expanded', String(open));
    };

    navToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        setMenuOpen(!navLinks.classList.contains('active'));
    });

    links.forEach(link => {
        link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('click', (e) => {
        if (navLinks.classList.contains('active') && !navLinks.contains(e.target) && !navToggle.contains(e.target)) {
            setMenuOpen(false);
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navLinks.classList.contains('active')) {
            setMenuOpen(false);
            navToggle.focus();
        }
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 900 && navLinks.classList.contains('active')) {
            setMenuOpen(false);
        }
    });
}

// 3. Scroll Reveal Animations (reveals scrolled-past sections too so anchor jumps never hide content)
function initScrollReveal() {
    const reveals = Array.from(document.querySelectorAll('.reveal'));
    if (reveals.length === 0) return;

    const revealVisibleOrPassed = () => {
        const triggerBottom = window.innerHeight * 0.98;
        reveals.forEach(element => {
            if (!element.classList.contains('active')) {
                const rect = element.getBoundingClientRect();
                if (rect.top <= triggerBottom) {
                    element.classList.add('active');
                }
            }
        });
    };

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -30px 0px'
        });

        reveals.forEach(element => observer.observe(element));
    }

    window.addEventListener('scroll', revealVisibleOrPassed, { passive: true });
    window.addEventListener('hashchange', () => setTimeout(revealVisibleOrPassed, 60));
    revealVisibleOrPassed();
}

// 4. Custom gold cursor (desktop fine pointer only, hidden until mouse enters)
function initCursor() {
    const dot = document.getElementById('cdot');
    const ring = document.getElementById('cring');
    if (!dot || !ring) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    document.addEventListener('mousemove', (e) => {
        dot.classList.add('visible');
        ring.classList.add('visible');
        dot.style.left = e.clientX + 'px';
        dot.style.top = e.clientY + 'px';
        ring.style.left = e.clientX + 'px';
        ring.style.top = e.clientY + 'px';
    });

    document.addEventListener('mouseleave', () => {
        dot.classList.remove('visible');
        ring.classList.remove('visible');
    });

    document.querySelectorAll('a, button, .gallery-card, .faq-question, .syllabus-header').forEach(el => {
        el.addEventListener('mouseenter', () => {
            ring.style.width = '48px';
            ring.style.height = '48px';
        });
        el.addEventListener('mouseleave', () => {
            ring.style.width = '36px';
            ring.style.height = '36px';
        });
    });
}

// 5. Contact Form Client-side Validation
function initContactValidation() {
    const contactForm = document.getElementById('contactForm');
    if (!contactForm) return;

    const fields = {
        name: {
            input: document.getElementById('formName'),
            validate: value => value.trim().length >= 3,
            errorMsg: 'Name must be at least 3 characters long.'
        },
        phone: {
            input: document.getElementById('formPhone'),
            validate: value => window.AariUtils.isValidIndianMobile(value),
            errorMsg: 'Please enter a valid 10-digit mobile number.'
        },
        message: {
            input: document.getElementById('formMessage'),
            validate: value => value.trim().length >= 10,
            errorMsg: 'Message must be at least 10 characters long.'
        }
    };

    window.AariUtils.bindFormValidation(contactForm, fields, () => {
        const nameVal = fields.name.input.value.trim();
        const phoneVal = fields.phone.input.value.trim();
        const messageVal = fields.message.input.value.trim();
        const typeEl = document.getElementById('formWorkType');
        const eventEl = document.getElementById('formEventDate');
        const typeLine = typeEl && typeEl.value ? `\nService/Course: ${typeEl.value}` : '';
        const eventLine = eventEl && eventEl.value.trim() ? `\nDesign Code / Function Date: ${eventEl.value.trim()}` : '';

        const whatsappText = encodeURIComponent(
            `Hello Ponnizhai Aari Boutique, my name is ${nameVal} (${phoneVal}).${typeLine}${eventLine}\n\nEnquiry: ${messageVal}`
        );
        const whatsappUrl = `https://wa.me/918940704322?text=${whatsappText}`;
        window.AariUtils.openWhatsAppWithStatus(
            contactForm,
            whatsappUrl,
            'Thank you for contacting us! Your enquiry is ready on WhatsApp.'
        );
    });
}
