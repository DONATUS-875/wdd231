
const parameters = new URLSearchParams(window.location.search);

const name = parameters.get("name");
const email = parameters.get("email");
const subject = parameters.get("subject");
const message = parameters.get("message");

const submissionDetails = document.querySelector("#submission-details");
const confirmationMessage = document.querySelector("#confirmation-message");

if (name && email && subject && message) {
    document.querySelector("#submitted-name").textContent = name;
    document.querySelector("#submitted-email").textContent = email;
    document.querySelector("#submitted-subject").textContent = subject;
    document.querySelector("#submitted-message").textContent = message;

    submissionDetails.hidden = false;
    confirmationMessage.textContent =
        `Thank you, ${name}! Your message has been received.`;
} else {
    confirmationMessage.textContent =
        "No contact form information was submitted. Please return to the About page to send us a message.";

    submissionDetails.hidden = true;
}
