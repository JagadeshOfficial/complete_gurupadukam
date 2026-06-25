# Gurupadukam Platform - WhatsApp Business API Integration Guide

This guide outlines how to configure, activate, and test the **Twilio WhatsApp Business API** for secure OTP verification and devotee notifications on the live Gurupadukam platform.

---

## 1. Prerequisites & Account Setup

To enable automated WhatsApp notifications, you must obtain a verified Twilio account and activate a WhatsApp Business Profile.

1. **Sign Up for Twilio**: Go to [Twilio Console](https://www.twilio.com/console) and create an account.
2. **Obtain a Twilio Phone Number**: Buy a Twilio number or register your own phone number.
3. **Request WhatsApp Enablement**:
   - In the Twilio Console, navigate to **Messaging** > **Senders** > **WhatsApp Senders**.
   - Submit a request to enable WhatsApp on your registered Twilio number.
   - Link your **Meta Business Manager ID** to complete the Meta business verification.
4. **Acquire API Credentials**:
   - Copy your **Account SID** and **Auth Token** from the Twilio Console homepage.

---

## 2. Environment Configurations

Define the following keys inside your backend environment file (`backend/.env` or `backend/.env.local`). These variables are dynamically loaded by `backend/server.js` on launch.

```env
# --- Twilio WhatsApp Configuration ---
TWILIO_ACCOUNT_SID=ACXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_WHATSAPP_NUMBER=+14155238886
```

> [!IMPORTANT]
> - Ensure the phone number starts with `+` and contains the country code (e.g. `+14155238886`).
> - For sandbox testing, use the Twilio Sandbox WhatsApp number (usually `+14155238886`).

---

## 3. Registering WhatsApp Templates (Meta Approval)

WhatsApp does not allow sending free-form outbound messages unless a user has messaged you within the last 24 hours. To initiate contact (such as sending OTPs or order invoices), you must register **Template Messages** and get approval from Meta.

### A. Template 1: User Registration OTP
* **Template Name**: `registration_otp`
* **Category**: `Utility`
* **Language**: `English (US)` or `Telugu`
* **Body Text**:
  > Hari Om! Your Gurupadukam verification code is *{{1}}*. This code expires in 5 minutes. Please do not share this OTP with anyone.

### B. Template 2: Order Placed Notification
* **Template Name**: `order_placed_alert`
* **Category**: `Utility`
* **Body Text**:
  > Hari Om *{{1}}*, your order *{{2}}* has been received on Gurupadukam.com. We will send your detailed invoice details once verified.

### C. Template 3: Order Confirmed Invoice
* **Template Name**: `order_confirmed_alert`
* **Category**: `Utility`
* **Body Text**:
  > Hari Om *{{1}}*, your order *{{2}}* has been confirmed! Total: ₹{{3}}. We have dispatched your sacred ingredients. Track shipment at: {{4}}

---

## 4. Testing & Verification Sandbox

Before your WhatsApp sender is fully approved by Meta, you can test using the **Twilio Sandbox for WhatsApp**:

1. In Twilio Console, go to **Messaging** > **Try it out** > **Send a WhatsApp Message**.
2. Scan the QR code or send the join keyword (e.g. `join sandbox-name`) to the sandbox number from your personal WhatsApp account.
3. Once joined, your personal number is whitelisted, allowing you to receive simulation OTPs and order updates instantly.

---

## 5. Live Production Webhooks

To track message delivery status (e.g. Sent, Delivered, Read) or handle incoming responses:
1. In **WhatsApp Senders** config, set the **Webhook URL for incoming messages** to:
   `https://api.gurupadukam.com/api/whatsapp/webhook`
2. Ensure your backend handles POST requests at `/api/whatsapp/webhook` to log responses or automate chat-bot triggers.
