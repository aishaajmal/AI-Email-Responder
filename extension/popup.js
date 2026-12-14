
const generateButton = document.getElementById("generateBtn");
const statusText = document.getElementById("status");

generateButton.addEventListener("click", async () => {
    statusText.textContent = "Generating reply...";
    generateButton.disabled = true;

    try {
        const [tab] = await chrome.tabs.query({
            active: true,
            currentWindow: true
        });

        if (!tab || !tab.id || !tab.url?.startsWith("https://mail.google.com/")) {
            throw new Error("Please open Gmail first.");
        }

        const result = await chrome.tabs.sendMessage(tab.id, {
            type: "GENERATE_REPLY"
        });

        if (!result || !result.success) {
            throw new Error(result?.error || "Could not generate reply.");
        }

        statusText.textContent = "Reply generated! Check Gmail.";

    } catch (error) {
        statusText.textContent = error.message;
    } finally {
        generateButton.disabled = false;
    }
});
