
function extractEmail() {
    const subjectElement = document.querySelector("h2.hP");
    const messageBodies = document.querySelectorAll(".a3s");
    const senderElements = document.querySelectorAll(".gD");

    const bodyElement = messageBodies[messageBodies.length - 1];
    const senderElement = senderElements[senderElements.length - 1];

    if (!subjectElement || !bodyElement) {
        throw new Error("Please open an email in Gmail first.");
    }

    const emailText = bodyElement.innerText.trim();

    if (!emailText) {
        throw new Error("Could not read the email message.");
    }

    return {
        subject: subjectElement.innerText.trim(),
        sender: senderElement
            ? senderElement.getAttribute("email") || senderElement.innerText
            : "Unknown sender",
        emailText
    };
}

function showReply(reply) {
    const oldPanel = document.getElementById("ai-email-reply-panel");
    if (oldPanel) oldPanel.remove();

    const panel = document.createElement("div");

    panel.id = "ai-email-reply-panel";
    panel.style.cssText = `
        position:fixed; right:20px; bottom:20px;
        width:360px; background:white; color:#222;
        border:1px solid #ccc; border-radius:10px;
        padding:16px; z-index:999999;
        box-shadow:0 4px 18px rgba(0,0,0,.2);
        font-family:Arial,sans-serif;
    `;

    const heading = document.createElement("h3");
    heading.textContent = "AI Suggested Reply";

    const textArea = document.createElement("textarea");
    textArea.value = reply;
    textArea.readOnly = true;
    textArea.style.cssText =
        "width:100%;height:180px;box-sizing:border-box;padding:10px;";

    const copyButton = document.createElement("button");
    copyButton.textContent = "Copy Reply";
    copyButton.onclick = async () => {
        try {
            await navigator.clipboard.writeText(reply);
            copyButton.textContent = "Copied!";
        } catch {
            textArea.select();
            document.execCommand("copy");
            copyButton.textContent = "Copied!";
        }
    };

    const closeButton = document.createElement("button");
    closeButton.textContent = "Close";
    closeButton.style.marginLeft = "10px";
    closeButton.onclick = () => panel.remove();

    panel.append(heading, textArea, copyButton, closeButton);
    document.body.appendChild(panel);
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type !== "GENERATE_REPLY") return;

    (async () => {
        try {
            const email = extractEmail();

            const result = await chrome.runtime.sendMessage({
                type: "CALL_BACKEND",
                email
            });

            if (!result?.success) {
                throw new Error(result?.error || "Backend request failed.");
            }

            showReply(result.reply);
            sendResponse({ success: true });

        } catch (error) {
            sendResponse({ success: false, error: error.message });
        }
    })();

    return true;
});
