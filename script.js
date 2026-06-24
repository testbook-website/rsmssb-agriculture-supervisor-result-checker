document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('resultForm');
    const submitBtn = document.getElementById('submitBtn');
    const resultOutput = document.getElementById('resultOutput');
    
    let qualifiedData = null;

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

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        if (!qualifiedData) {
            showError('Data is still loading. Please wait a moment and try again.');
            return;
        }

        const name = document.getElementById('name').value.trim();
        const roll = document.getElementById('roll').value.trim();
        
        // Show loading state
        submitBtn.innerHTML = '<div class="spinner" style="display: block;"></div>';
        submitBtn.disabled = true;
        resultOutput.className = 'result-box hidden';

        // Simulate a slight delay for better UX
        setTimeout(() => {
            checkResult(name, roll);
            submitBtn.innerHTML = 'Check Result';
            submitBtn.disabled = false;
        }, 800);
    });

    function checkResult(name, roll) {
        if (qualifiedData.hasOwnProperty(roll)) {
            // Verify name loosely if desired, but user said "by matching roll numbers"
            // We will just confirm qualification based on roll number
            const matchedName = qualifiedData[roll];
            showSuccess(name, roll);
        } else {
            showFailure(name, roll);
        }
    }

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
