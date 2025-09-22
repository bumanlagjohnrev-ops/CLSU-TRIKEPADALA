// CLSU Express Check-In Form JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Get form elements
    const form = document.getElementById('expressCheckInForm');
    const moodSlider = document.getElementById('moodSlider');
    const descriptionTextarea = document.getElementById('description');
    const charCount = document.getElementById('charCount');
    const successMessage = document.getElementById('successMessage');
    const emojis = document.querySelectorAll('.emoji');
    const concernsError = document.getElementById('concernsError');

    // Initialize form components
    initializeMoodSlider();
    initializeCharacterCounter();
    initializeFormSubmission();
    initializeContactMethodDependencies();

    // Initialize mood slider functionality
    function initializeMoodSlider() {
        // Update emoji display based on slider value
        function updateMoodEmojis(value) {
            emojis.forEach((emoji, index) => {
                emoji.classList.remove('active');
                if (index === parseInt(value) - 1) {
                    emoji.classList.add('active');
                }
            });
        }

        // Set initial mood
        updateMoodEmojis(moodSlider.value);

        // Handle slider change
        moodSlider.addEventListener('input', function(e) {
            e.stopPropagation();
            updateMoodEmojis(this.value);
        });

        // Handle emoji clicks
        emojis.forEach((emoji, index) => {
            emoji.addEventListener('click', function(e) {
                e.stopPropagation();
                const moodValue = index + 1;
                moodSlider.value = moodValue;
                updateMoodEmojis(moodValue);
            });
        });
    }

    // Initialize character counter
    function initializeCharacterCounter() {
        function updateCharCounter() {
            const currentLength = descriptionTextarea.value.length;
            const maxLength = 200;
            charCount.textContent = currentLength;
            
            const counter = document.querySelector('.character-counter');
            counter.classList.remove('warning', 'error');
            
            if (currentLength > maxLength * 0.8) {
                counter.classList.add('warning');
            }
            if (currentLength >= maxLength) {
                counter.classList.add('error');
            }
        }

        // Initial count
        updateCharCounter();

        // Update on input
        descriptionTextarea.addEventListener('input', updateCharCounter);
    }

    // Initialize form submission
    function initializeFormSubmission() {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            console.log('Form submission started');
            handleFormSubmission();
        });
    }

    // Handle form submission
    function handleFormSubmission() {
        const submitButton = form.querySelector('button[type="submit"]');
        
        console.log('Validating form...');
        
        // Clear previous errors
        clearAllErrors();
        
        // Validate form
        const validationResult = validateCompleteForm();
        
        if (validationResult.isValid) {
            console.log('Form is valid, submitting...');
            
            // Show loading state
            submitButton.disabled = true;
            submitButton.classList.add('loading');
            submitButton.textContent = 'Submitting...';
            
            // Simulate form submission delay
            setTimeout(() => {
                console.log('Showing success message');
                showSuccessMessage();
                
                // Reset button
                submitButton.disabled = false;
                submitButton.classList.remove('loading');
                submitButton.textContent = 'Submit Check-In Form';
            }, 1500);
        } else {
            console.log('Form validation failed:', validationResult.errors);
            showValidationErrors(validationResult.errors);
            scrollToFirstError();
        }
    }

    // Clear all errors
    function clearAllErrors() {
        // Clear field errors
        form.querySelectorAll('.invalid').forEach(element => {
            element.classList.remove('invalid');
        });
        
        // Clear concerns error
        concernsError.classList.remove('show');
        concernsError.textContent = '';
    }

    // Validate complete form
    function validateCompleteForm() {
        const errors = [];
        let isValid = true;

        // Check year level
        const yearLevel = form.querySelector('[name="yearLevel"]:checked');
        if (!yearLevel) {
            errors.push({ field: 'yearLevel', message: 'Please select your year level' });
            markRadioGroupInvalid('yearLevel');
            isValid = false;
        }

        // Check concerns (at least one must be selected)
        const concerns = form.querySelectorAll('[name="concerns"]:checked');
        if (concerns.length === 0) {
            errors.push({ field: 'concerns', message: 'Please select at least one concern' });
            markCheckboxGroupInvalid('concerns');
            isValid = false;
        }

        // Check urgency
        const urgency = form.querySelector('[name="urgency"]:checked');
        if (!urgency) {
            errors.push({ field: 'urgency', message: 'Please select urgency level' });
            markRadioGroupInvalid('urgency');
            isValid = false;
        }

        // Check previous help
        const previousHelp = form.querySelector('[name="previousHelp"]:checked');
        if (!previousHelp) {
            errors.push({ field: 'previousHelp', message: 'Please indicate if you\'ve sought help before' });
            markRadioGroupInvalid('previousHelp');
            isValid = false;
        }

        // Check support type
        const supportType = form.querySelector('[name="supportType"]:checked');
        if (!supportType) {
            errors.push({ field: 'supportType', message: 'Please select preferred support type' });
            markRadioGroupInvalid('supportType');
            isValid = false;
        }

        // Check follow-up method
        const followupMethod = form.querySelector('[name="followupMethod"]:checked');
        if (!followupMethod) {
            errors.push({ field: 'followupMethod', message: 'Please select follow-up method' });
            markRadioGroupInvalid('followupMethod');
            isValid = false;
        }

        // Check privacy preference
        const privacy = form.querySelector('[name="privacy"]:checked');
        if (!privacy) {
            errors.push({ field: 'privacy', message: 'Please select privacy preference' });
            markRadioGroupInvalid('privacy');
            isValid = false;
        }

        // Validate contact info based on follow-up method
        if (followupMethod) {
            const emailField = document.getElementById('email');
            const mobileField = document.getElementById('mobile');

            if (followupMethod.value === 'Email') {
                if (!emailField.value.trim()) {
                    errors.push({ field: 'email', message: 'Email is required for email follow-up' });
                    emailField.classList.add('invalid');
                    isValid = false;
                } else if (!isValidEmail(emailField.value)) {
                    errors.push({ field: 'email', message: 'Please enter a valid email address' });
                    emailField.classList.add('invalid');
                    isValid = false;
                }
            }

            if (followupMethod.value === 'Text/SMS' || followupMethod.value === 'Phone call') {
                if (!mobileField.value.trim()) {
                    errors.push({ field: 'mobile', message: 'Mobile number is required for SMS/phone follow-up' });
                    mobileField.classList.add('invalid');
                    isValid = false;
                } else if (!isValidMobile(mobileField.value)) {
                    errors.push({ field: 'mobile', message: 'Please enter a valid mobile number' });
                    mobileField.classList.add('invalid');
                    isValid = false;
                }
            }
        }

        return { isValid, errors };
    }

    // Mark radio group as invalid
    function markRadioGroupInvalid(groupName) {
        const radioButtons = form.querySelectorAll(`[name="${groupName}"]`);
        radioButtons.forEach(radio => {
            radio.closest('.radio-option').classList.add('invalid');
        });
    }

    // Mark checkbox group as invalid
    function markCheckboxGroupInvalid(groupName) {
        const checkboxes = form.querySelectorAll(`[name="${groupName}"]`);
        checkboxes.forEach(checkbox => {
            checkbox.closest('.checkbox-option').classList.add('invalid');
        });
        
        concernsError.textContent = 'Please select at least one concern.';
        concernsError.classList.add('show');
    }

    // Show validation errors
    function showValidationErrors(errors) {
        // Create error summary
        let errorSummary = 'Please fix the following errors:\n';
        errors.forEach(error => {
            errorSummary += `• ${error.message}\n`;
        });
        
        // Show alert for immediate feedback
        alert(errorSummary);
    }

    // Scroll to first error
    function scrollToFirstError() {
        const firstError = form.querySelector('.invalid');
        if (firstError) {
            firstError.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'center' 
            });
        }
    }

    // Show success message
    function showSuccessMessage() {
        form.style.display = 'none';
        successMessage.classList.remove('hidden');
        
        // Scroll to top
        window.scrollTo({ 
            top: 0, 
            behavior: 'smooth' 
        });
    }

    // Email validation
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // Mobile validation
    function isValidMobile(mobile) {
        const cleanMobile = mobile.replace(/\s+/g, '');
        const mobileRegex = /^(\+63|0)?[0-9]{10,11}$/;
        return mobileRegex.test(cleanMobile);
    }

    // Initialize contact method dependencies
    function initializeContactMethodDependencies() {
        const followupRadios = form.querySelectorAll('[name="followupMethod"]');
        const emailField = document.getElementById('email');
        const mobileField = document.getElementById('mobile');
        const emailLabel = emailField.closest('.form-group').querySelector('.form-label');
        const mobileLabel = mobileField.closest('.form-group').querySelector('.form-label');

        followupRadios.forEach(radio => {
            radio.addEventListener('change', function() {
                // Clear validation states
                emailField.classList.remove('invalid', 'valid');
                mobileField.classList.remove('invalid', 'valid');

                // Reset labels to optional
                emailLabel.innerHTML = 'Email <span class="optional">(Optional)</span>';
                mobileLabel.innerHTML = 'Mobile <span class="optional">(Optional)</span>';

                // Update requirements based on selection
                if (this.value === 'Email') {
                    emailLabel.innerHTML = 'Email <span class="required">*</span>';
                } else if (this.value === 'Text/SMS' || this.value === 'Phone call') {
                    mobileLabel.innerHTML = 'Mobile <span class="required">*</span>';
                }
            });
        });
    }

    // Reset form function (global function for success message button)
    window.resetForm = function() {
        console.log('Resetting form');
        
        // Reset form data
        form.reset();
        
        // Show form, hide success message
        form.style.display = 'block';
        successMessage.classList.add('hidden');
        
        // Reset all validation states
        form.querySelectorAll('.invalid, .valid').forEach(element => {
            element.classList.remove('invalid', 'valid');
        });
        
        // Reset mood slider to default
        moodSlider.value = 3;
        emojis.forEach((emoji, index) => {
            emoji.classList.remove('active');
            if (index === 2) { // Default to neutral (index 2 = mood 3)
                emoji.classList.add('active');
            }
        });
        
        // Reset character counter
        charCount.textContent = '0';
        document.querySelector('.character-counter').classList.remove('warning', 'error');
        
        // Hide error messages
        concernsError.classList.remove('show');
        
        // Reset contact labels to optional
        const emailLabel = document.getElementById('email').closest('.form-group').querySelector('.form-label');
        const mobileLabel = document.getElementById('mobile').closest('.form-group').querySelector('.form-label');
        emailLabel.innerHTML = 'Email <span class="optional">(Optional)</span>';
        mobileLabel.innerHTML = 'Mobile <span class="optional">(Optional)</span>';
        
        // Scroll to top
        window.scrollTo({ 
            top: 0, 
            behavior: 'smooth' 
        });
    };

    // Add real-time validation clearing for better UX
    form.addEventListener('change', function(e) {
        const target = e.target;
        
        // Clear validation errors when user makes changes
        if (target.type === 'radio' || target.type === 'checkbox') {
            target.closest('.radio-option, .checkbox-option').classList.remove('invalid');
            
            // Clear concerns error when any concern is checked
            if (target.name === 'concerns' && target.checked) {
                concernsError.classList.remove('show');
                form.querySelectorAll('[name="concerns"]').forEach(cb => {
                    cb.closest('.checkbox-option').classList.remove('invalid');
                });
            }
        } else if (target.type === 'email' || target.type === 'tel' || target.type === 'text') {
            target.classList.remove('invalid');
        }
    });

    // Keyboard navigation for mood slider
    moodSlider.addEventListener('keydown', function(e) {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            setTimeout(() => {
                emojis.forEach((emoji, index) => {
                    emoji.classList.remove('active');
                    if (index === parseInt(this.value) - 1) {
                        emoji.classList.add('active');
                    }
                });
            }, 0);
        }
    });

    console.log('CLSU Express Check-In Form initialized successfully!');
});