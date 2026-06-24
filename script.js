document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('resultForm');
    const submitBtn = document.getElementById('submitBtn');
    const resultOutput = document.getElementById('resultOutput');
    
    let qualifiedData = null;

    // Google Apps Script Web App URL for storing leads
    const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzONQYjxoWnbg6IUZwIPtf_hjHuHcq9m6KKxF9Xa6-6UTdakQaBBskCwwVBQiorhsQN4g/exec";

    // Fetch the JSON data
    async function loadData() {
        try {
            const response = await fetch('qualified_list.json');
            if (!response.ok) throw new Error('Network response was not ok');
            qualifiedData = await response.json();
        } catch (error) {
            console.error('Error loading result data:', error);
            showError('Unable to load result database. Please try again later.');
        }
    }

    // Load data in background
    loadData();

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        if (!qualifiedData) {
            showError('Data is still loading. Please wait a moment and try again.');
            return;
        }

        const name = document.getElementById('name').value.trim();
        const mobile = document.getElementById('mobile').value.trim();
        const roll = document.getElementById('roll').value.trim();
        
        // Show loading state
        submitBtn.innerHTML = '<div class="spinner" style="display: block;"></div>';
        submitBtn.disabled = true;
        resultOutput.className = 'result-box hidden';

        // Check if qualified
        const isQualified = qualifiedData.hasOwnProperty(roll);
        const resultStatus = isQualified ? "Qualified" : "Not Qualified";

        // Try to save lead to Google Sheets asynchronously without blocking the UI
        if (GOOGLE_SCRIPT_URL !== "YOUR_GOOGLE_APPS_SCRIPT_URL_HERE") {
            try {
                const formData = new FormData();
                formData.append('Name', name);
                formData.append('Mobile', mobile);
                formData.append('Roll', roll);
                formData.append('Result', resultStatus);
                formData.append('Timestamp', new Date().toISOString());

                fetch(GOOGLE_SCRIPT_URL, {
                    method: 'POST',
                    body: formData,
                    mode: 'no-cors' // Google Script responses can be opaque when not setting up CORS fully
                }).catch(err => console.error('Error saving lead:', err));
            } catch (error) {
                console.error('Error capturing lead:', error);
            }
        }

        // Simulate a slight delay for better UX
        setTimeout(() => {
            if (isQualified) {
                showSuccess(name, roll);
            } else {
                showFailure(name, roll);
            }
            submitBtn.innerHTML = 'Check Result';
            submitBtn.disabled = false;
        }, 800);
    });

    function showSuccess(name, roll) {
        resultOutput.className = 'result-box success';
        resultOutput.innerHTML = `
            <div class="result-icon">🎉</div>
            <div class="result-title">Congratulations!</div>
            <div class="result-message">
                <span class="result-name">${name}</span> (Roll No: ${roll}) has <strong>qualified</strong> in the Agriculture Supervisor Exam 2026!
            </div>
        `;
    }

    function showFailure(name, roll) {
        resultOutput.className = 'result-box error';
        resultOutput.innerHTML = `
            <div class="result-icon">😔</div>
            <div class="result-title">Not Qualified</div>
            <div class="result-message">
                We're sorry, <span class="result-name">${name}</span>. Roll No: ${roll} did not qualify in this provisional merit list. Don't lose hope and keep preparing!
            </div>
        `;
    }

    function showError(message) {
        resultOutput.className = 'result-box error';
        resultOutput.innerHTML = `
            <div class="result-icon">⚠️</div>
            <div class="result-title">Error</div>
            <div class="result-message">${message}</div>
        `;
    }
});
