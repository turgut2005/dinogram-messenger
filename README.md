# Dinogram

Dinogram is a multilingual messaging and social communication application.

## Product direction

- One-to-one and group conversations
- Text, voice messages, images, videos, documents, GIFs and stickers
- Message replies, reactions, forwarding, editing and deletion
- Read receipts, online status and notifications
- Audio and video calling
- User profiles and contact discovery
- Localized interface: Azerbaijani, Uzbek, Turkish, English, Russian and Arabic, with an extensible locale system and right-to-left support

## Design direction

The conversation screen follows the user-provided reference: a light mint-green background with a delicate white ornamental pattern, white incoming message bubbles, green outgoing bubbles, a green conversation header, and a bottom composer with attachment, emoji/GIF/sticker, microphone and send controls.

## Initial technical direction

- Next.js, React and TypeScript for the web application
- Supabase Auth, Postgres, Realtime and Storage for backend services
- Capacitor for Android packaging
- LiveKit evaluation for audio/video calls
- `next-intl` (or an equivalent locale system) for translations

## Development principles

- Start with free tiers and avoid paid services unless explicitly approved.
- Keep secrets in environment variables; never commit API secrets.
- Build and verify features incrementally, with security and accessibility in mind.

## Status

Project setup is in progress. The Supabase project and initial database schema have been created. Application source code and deployment configuration are the next steps.
