
const BACKEND_URL = "http://localhost:3000";

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === "CALL_BACKEND") {
        (async () => {
            try {
                const response = await fetch(
                    `${BACKEND_URL}/api/generate-reply`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify(message.email)
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error || "Backend request failed");
                }

                sendResponse({
                    success: true,
                    reply: data.reply
                });

            } catch (error) {
                sendResponse({
                    success: false,
                    error: error.message
                });
            }
        })();

        return true;
    }
});
