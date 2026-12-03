# Backend setup

Quick steps to configure and run the backend, including optional Twilio SMS integration.

1. Install dependencies

```bash
cd Backend
npm install
```

2. Configure environment

- Copy `.env.example` to `.env` and fill in values.
- If you want SMS sending to work, set `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_FROM`.

Example `.env` (do NOT commit):

```
MONGO_URL=mongodb://127.0.0.1:27017/chargestore
PORT=5000
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_token_here
TWILIO_FROM=+1234567890
JWT_SECRET=chargestore_secret_key_2026
```

3. Run the server

```bash
npm start
```

4. How SMS works in this project

- If Twilio credentials are present in `.env`, the server will use Twilio to send SMS messages.
- Otherwise, verification codes will be printed to the server console (useful for local testing).
- Code expiry: 15 minutes. Max 3 verification attempts. Max 3 resends per hour.

5. Notes

- Keep your `.env` file secret. Use environment variables in production instead of `.env` files when possible.
- To enable Twilio, create an account at https://www.twilio.com/, get your credentials and a verified `from` number.
