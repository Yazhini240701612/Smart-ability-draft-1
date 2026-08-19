const key = "kalvi-kal-messages-v1";

const initialMessages = [
  {
    id: "msg-welcome",
    senderRole: "staff",
    sender: "Meena Rao",
    recipientRole: "caregiver",
    recipient: "Lakshmi Kumar",
    text: "Welcome to Kalvi Kal. I will share simple learning updates here.",
    createdAt: new Date().toISOString(),
    readBy: ["staff"],
  },
];

export function loadMessages() {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") || initialMessages;
  } catch {
    return initialMessages;
  }
}

export function saveMessages(messages) {
  localStorage.setItem(key, JSON.stringify(messages));
}

export function sendMessage({ senderRole, sender, recipientRole, recipient, text }) {
  const messages = loadMessages();
  const next = [
    ...messages,
    {
      id: `msg-${Date.now()}`,
      senderRole,
      sender,
      recipientRole,
      recipient,
      text,
      createdAt: new Date().toISOString(),
      readBy: [senderRole],
    },
  ];
  saveMessages(next);
  return next;
}

export function unreadCount(role) {
  return loadMessages().filter((message) => !message.readBy?.includes(role) && message.recipientRole === role).length;
}
