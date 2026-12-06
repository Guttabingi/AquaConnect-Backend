
export const sendVerificationEmail = async (email, token) => {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
            'accept': 'application/json',
            'api-key': process.env.BREVO_API_KEY,
            'content-type': 'application/json'
        },
        body: JSON.stringify({
            sender: {
                name: 'AquaConnect',
                email: process.env.BREVO_SENDER_EMAIL
            },
            to: [
                { email }
            ],
            subject: 'Verify your AquaConnect account',
            textContent: `Your AquaConnect verification code is ${token}. It expires in 10 minutes.`,
            htmlContent: `
                <div style="font-family: Arial, sans-serif;">
                    <h2>Welcome to AquaConnect!</h2>
                    <p>Use the verification code below to verify your account:</p>
                    <h1 style="letter-spacing: 5px;">${token}</h1>
                    <p>This code expires in 10 minutes.</p>
                </div>
            `
        })
    });

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Brevo email error: ${error}`);
    }
};
