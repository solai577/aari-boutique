/* faq.js - Interactive FAQ Accordion */

document.addEventListener('DOMContentLoaded', () => {
    window.AariUtils.initExclusiveAccordion({
        itemSelector: '.faq-item',
        triggerSelector: '.faq-question',
        bodySelector: '.faq-answer',
        openFirst: window.innerWidth > 768
    });
});
