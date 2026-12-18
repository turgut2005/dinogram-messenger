# Dinogram

Dinogram is a multilingual messaging and social communication application.

## Current milestone: first web MVP

The repository now contains a Next.js App Router application with:
- Email/password sign-up and sign-in through Supabase Auth
- User profile loading
- Search for existing users by display name or username
- One-to-one conversation creation
- Text message sending and history
- Supabase Realtime subscription for incoming messages
- Responsive desktop/mobile messenger layout
- Azerbaijani, Uzbek, Turkish, English, Russian and Arabic starter interface strings
- RTL layout direction for Arabic

## Design direction

The conversation screen follows the user-provided reference: a light mint-green background with a delicate white ornamental pattern, white incoming message bubbles, green outgoing bubbles, a green conversation header, and a bottom composer.

## Stack

- Next.js 16, React 19 and TypeScript
- Supabase Auth, Postgres and Realtime
- Capacitor is planned for Android packaging after the web MVP is verified.

## Run locally

1. Install Node.js 22 or newer.
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env.local`.
4. Set the Supabase project URL and publishable key in `.env.local`.
5. Start the development server: `npm run dev`

Required environment variables:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

The publishable key is intended for client-side use. Never put a Supabase secret or service-role key in a `NEXT_PUBLIC_` variable or commit it to Git.

## Supabase project

The app is configured to use the separately created Dinogram Supabase project. Its database includes profiles, conversations, participants, messages, attachments and reactions, with row-level security enabled. The `messages` table is enabled for Supabase Realtime.

## Development principles

- Start with free tiers and avoid paid services unless explicitly approved.
- Keep secrets in environment variables; never commit API secrets.
- Build and verify features incrementally, with security and accessibility in mind.

## Planned next milestones

- Profile editing and username setup
- Group conversations
- Image, document and voice-message uploads with private Storage policies
- Message replies, reactions, edit/delete and read receipts
- Push notifications
- Audio/video calling (evaluate free-tier limits before enabling)
- Capacitor Android packaging and APK testing

Voice/video calls and media uploads are not implemented in this initial milestone. The language selector provides starter interface translations; broad world-language coverage will be expanded and reviewed progressively.
