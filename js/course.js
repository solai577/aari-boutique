/* course.js - Syllabus accordion & Registration form handling */

document.addEventListener('DOMContentLoaded', () => {
    window.AariUtils.initExclusiveAccordion({
        itemSelector: '.syllabus-module',
        triggerSelector: '.syllabus-header',
        bodySelector: '.syllabus-body',
        openFirst: true
    });
    initRegistrationValidation();
});

// Admission Form Validation & WhatsApp Redirect
function initRegistrationValidation() {
    const registerForm = document.getElementById('registerForm');
    if (!registerForm) return;

    const fields = {
        name: {
            input: document.getElementById('regName'),
            validate: val => val.trim().length >= 3,
            errorMsg: 'Name must be at least 3 characters long.'
        },
        phone: {
            input: document.getElementById('regPhone'),
            validate: val => window.AariUtils.isValidIndianMobile(val),
            errorMsg: 'Please enter a valid 10-digit mobile number.'
        }
    };

    window.AariUtils.bindFormValidation(registerForm, fields, () => {
        const nameVal = fields.name.input.value.trim();
        const phoneVal = fields.phone.input.value.trim();
        const modeInput = document.querySelector('input[name="classMode"]:checked');
        const modeVal = modeInput ? modeInput.value : 'Not Specified';
        const batchEl = document.getElementById('regBatch');
        const batchLine = batchEl && batchEl.value ? `\n- Batch Timing: ${batchEl.value}` : '';

        const messageStr = `Hello Ponnizhai Aari Boutique & Academy!\n\nI want to register for the *All-in-One Master Aari Course (₹2,000 / Month)*.\n\nDetails:\n- Name: ${nameVal}\n- WhatsApp: ${phoneVal}\n- Preferred Mode: ${modeVal}${batchLine}`;
        const whatsappUrl = `https://wa.me/918940704322?text=${encodeURIComponent(messageStr)}`;

        window.AariUtils.openWhatsAppWithStatus(
            registerForm,
            whatsappUrl,
            'Registration ready! Opening WhatsApp to confirm your admission.'
        );
    });
}
