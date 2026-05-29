# Setup

## 1. Deploy Relay

```bash
npm start
```

```bash
MAKEPAY_KEY_ID=...
MAKEPAY_KEY_SECRET=...
MAKEPAY_WEBHOOK_SECRET=...
MAKEPAY_PRODUCTS_JSON='{"membership":{"title":"Membership","amount":"9.00","currency":"USD"}}'
```

## 2. Add Theme Partial

Copy `theme/partials/makepay-button.hbs` into your theme and render:

```hbs
{{> "makepay-button" product="membership" label="Pay with MakePay"}}
```

## 3. Add Script

In Ghost Code Injection footer:

```html
<script src="https://payments.example.com/embed.js"
        data-makepay-relay="https://payments.example.com"
        defer></script>
```

## 4. Configure Webhook

Point MakePay webhooks at:

```text
https://payments.example.com/makepay/webhooks
```

