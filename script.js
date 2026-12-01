// ========================================
// DOM Element References
// ========================================
const passwordOutput = document.getElementById('password-output');
const lengthSlider = document.getElementById('length-slider');
const lengthValue = document.getElementById('length-value');
const uppercaseCheckbox = document.getElementById('uppercase');
const lowercaseCheckbox = document.getElementById('lowercase');
const numbersCheckbox = document.getElementById('numbers');
const symbolsCheckbox = document.getElementById('symbols');
const generateBtn = document.getElementById('generate-btn');
const copyBtn = document.getElementById('copy-btn');
const regenerateBtn = document.getElementById('regenerate-btn');
const toggleVisibilityBtn = document.getElementById('toggle-visibility');
const eyeIcon = document.getElementById('eye-icon');
const eyeOffIcon = document.getElementById('eye-off-icon');
const feedbackMessage = document.getElementById('feedback-message');
const strengthText = document.getElementById('strength-text');
const strengthFill = document.getElementById('strength-fill');

// ========================================
// Character Sets
// ========================================
const CHARACTER_SETS = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*'
};

// ========================================
// Utility Functions
// ========================================

/**
 * Returns a cryptographically secure random integer between 0 (inclusive) and max (exclusive).
 * Uses the Web Crypto API for better randomness than Math.random().
 */
function getSecureRandomIndex(max) {
  const randomArray = new Uint32Array(1);
  window.crypto.getRandomValues(randomArray);
  return randomArray[0] % max;
}

/**
 * Picks a random character from a given string using secure randomness.
 */
function getRandomCharacter(characters) {
  const index = getSecureRandomIndex(characters.length);
  return characters[index];
}

/**
 * Shuffles an array in place using the Fisher-Yates algorithm with secure randomness.
 * This ensures characters (including guaranteed ones) are randomly distributed.
 */
function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = getSecureRandomIndex(i + 1);
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

/**
 * Displays a feedback message to the user.
 * @param {string} message - The message to display.
 * @param {string} type - The message type: 'success' or 'error'.
 */
function showFeedback(message, type = 'success') {
  feedbackMessage.textContent = message;
  feedbackMessage.className = 'feedback ' + type;

  // Automatically clear the message after a few seconds
  clearTimeout(showFeedback.timeoutId);
  showFeedback.timeoutId = setTimeout(() => {
    feedbackMessage.textContent = '';
    feedbackMessage.className = 'feedback';
  }, 3000);
}

// ========================================
// Password Generation
// ========================================

/**
 * Builds a list of selected character options and the combined character pool.
 */
function getSelectedOptions() {
  const options = [];

  if (uppercaseCheckbox.checked) {
    options.push({ key: 'uppercase', chars: CHARACTER_SETS.uppercase });
  }
  if (lowercaseCheckbox.checked) {
    options.push({ key: 'lowercase', chars: CHARACTER_SETS.lowercase });
  }
  if (numbersCheckbox.checked) {
    options.push({ key: 'numbers', chars: CHARACTER_SETS.numbers });
  }
  if (symbolsCheckbox.checked) {
    options.push({ key: 'symbols', chars: CHARACTER_SETS.symbols });
  }

  return options;
}

/**
 * Generates a random password based on the selected length and character options.
 * Guarantees at least one character from each selected category when possible.
 */
function generatePassword() {
  const length = parseInt(lengthSlider.value, 10);
  const selectedOptions = getSelectedOptions();

  // Validate: at least one character type must be selected
  if (selectedOptions.length === 0) {
    passwordOutput.value = '';
    updateStrengthIndicator('');
    showFeedback('Please select at least one character option.', 'error');
    return;
  }

  // Combine all selected characters into one pool
  const combinedChars = selectedOptions.map(option => option.chars).join('');
  const passwordChars = [];

  // Guarantee at least one character from each selected type
  selectedOptions.forEach(option => {
    passwordChars.push(getRandomCharacter(option.chars));
  });

  // Fill the remaining length with random characters from the combined pool
  const remainingLength = length - passwordChars.length;
  for (let i = 0; i < remainingLength; i++) {
    passwordChars.push(getRandomCharacter(combinedChars));
  }

  // If length is smaller than selected options count, trim and shuffle
  // (e.g., length 4 but 4+ categories isn't possible here, but handle safely)
  const finalPassword = shuffleArray(passwordChars).slice(0, length).join('');

  // Display the generated password
  passwordOutput.value = finalPassword;
  updateStrengthIndicator(finalPassword);
  clearFeedbackIfError();
}

/**
 * Clears feedback only when it is an error message (e.g., after a successful generation).
 */
function clearFeedbackIfError() {
  if (feedbackMessage.classList.contains('error')) {
    feedbackMessage.textContent = '';
    feedbackMessage.className = 'feedback';
  }
}

// ========================================
// Password Strength Indicator
// ========================================

/**
 * Calculates and displays password strength based on length and character variety.
 */
function updateStrengthIndicator(password) {
  if (!password) {
    strengthText.textContent = '—';
    strengthText.className = 'strength-text';
    strengthFill.className = 'strength-fill';
    return;
  }

  let score = 0;
  const length = password.length;
  const selectedCount = getSelectedOptions().length;

  // Score based on password length
  if (length >= 8) score += 1;
  if (length >= 12) score += 1;
  if (length >= 16) score += 1;
  if (length >= 20) score += 1;

  // Score based on character variety
  if (selectedCount >= 2) score += 1;
  if (selectedCount >= 3) score += 1;
  if (selectedCount === 4) score += 1;

  // Determine strength level
  let level = 'weak';
  let label = 'Weak';

  if (score >= 6) {
    level = 'strong';
    label = 'Strong';
  } else if (score >= 4) {
    level = 'medium';
    label = 'Medium';
  }

  strengthText.textContent = label;
  strengthText.className = 'strength-text ' + level;
  strengthFill.className = 'strength-fill ' + level;
}

// ========================================
// Clipboard Copy
// ========================================

/**
 * Copies the generated password to the clipboard using the Clipboard API.
 * Falls back to a legacy method if the Clipboard API is unavailable.
 */
async function copyPassword() {
  const password = passwordOutput.value;

  if (!password) {
    showFeedback('Generate a password first before copying.', 'error');
    return;
  }

  try {
    // Use the modern Clipboard API when available
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(password);
    } else {
      // Fallback for older browsers
      passwordOutput.select();
      document.execCommand('copy');
      window.getSelection().removeAllRanges();
    }

    showFeedback('Password copied to clipboard!', 'success');
    copyBtn.classList.add('copied');

    // Remove the copied visual state after a short delay
    setTimeout(() => {
      copyBtn.classList.remove('copied');
    }, 1500);
  } catch (error) {
    showFeedback('Could not copy password. Please try again.', 'error');
  }
}

// ========================================
// Show/Hide Password
// ========================================

/**
 * Toggles the password visibility between plain text and hidden dots.
 */
function togglePasswordVisibility() {
  const isHidden = passwordOutput.type === 'password';

  passwordOutput.type = isHidden ? 'text' : 'password';
  eyeIcon.classList.toggle('hidden', !isHidden);
  eyeOffIcon.classList.toggle('hidden', isHidden);

  // Update accessible label for screen readers
  const label = isHidden ? 'Hide password' : 'Show password';
  toggleVisibilityBtn.setAttribute('aria-label', label);
  toggleVisibilityBtn.setAttribute('title', label);
}

// ========================================
// Slider UI Update
// ========================================

/**
 * Updates the displayed length value and the slider's filled track background.
 */
function updateLengthDisplay() {
  const value = parseInt(lengthSlider.value, 10);
  const min = parseInt(lengthSlider.min, 10);
  const max = parseInt(lengthSlider.max, 10);
  const percentage = ((value - min) / (max - min)) * 100;

  lengthValue.textContent = value;

  // Create a filled track effect using a linear gradient
  lengthSlider.style.background =
    'linear-gradient(90deg, #1e3a6d 0%, #2a4f8a ' + percentage + '%, #d1d9e6 ' + percentage + '%, #d1d9e6 100%)';
}

// ========================================
// Event Listeners
// ========================================

// Generate password on button click
generateBtn.addEventListener('click', generatePassword);

// Regenerate password using the regenerate icon button
regenerateBtn.addEventListener('click', () => {
  regenerateBtn.classList.add('spinning');
  generatePassword();
  setTimeout(() => regenerateBtn.classList.remove('spinning'), 500);
});

// Copy password to clipboard
copyBtn.addEventListener('click', copyPassword);

// Toggle show/hide password
toggleVisibilityBtn.addEventListener('click', togglePasswordVisibility);

// Update length display when slider moves
lengthSlider.addEventListener('input', updateLengthDisplay);

// Generate a new password when options change for immediate feedback
[uppercaseCheckbox, lowercaseCheckbox, numbersCheckbox, symbolsCheckbox].forEach(checkbox => {
  checkbox.addEventListener('change', () => {
    // Only auto-generate if a password already exists or if user is adjusting options
    if (passwordOutput.value) {
      generatePassword();
    } else {
      // Keep strength indicator in sync with selected options
      updateStrengthIndicator('');
    }
  });
});

// ========================================
// Initialize App
// ========================================
updateLengthDisplay();
generatePassword();
