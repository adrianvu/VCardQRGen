# VCard QR Code Generator

A web application that generates QR codes for VCard contact information with shortlink URLs for easy sharing and downloading.

## Overview

This app allows users to:
- Enter contact details (first name, last name, email, company, job title, phone)
- Generate a QR code that links to a shortlink URL
- Share the shortlink with others who can download the VCard contact file
- Download the QR code as an image or the VCard directly

## Project Structure

```
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/ui/  # Shadcn UI components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── lib/            # Utility functions and query client
│   │   ├── pages/          # Page components
│   │   │   ├── home.tsx    # Main form and QR generation
│   │   │   ├── vcard-view.tsx # VCard viewing/download page
│   │   │   └── not-found.tsx
│   │   ├── App.tsx         # Main app with routing
│   │   └── index.css       # Tailwind CSS styles
├── server/                 # Backend Express server
│   ├── routes.ts           # API endpoints
│   ├── storage.ts          # In-memory storage for VCards
│   └── index.ts            # Server entry point
├── shared/
│   └── schema.ts           # Shared TypeScript types and Zod schemas
```

## Tech Stack

- **Frontend**: React, Tailwind CSS, Shadcn UI, TanStack Query, Wouter
- **Backend**: Express.js with TypeScript
- **QR Code**: qrcode.react
- **Validation**: Zod
- **Storage**: PostgreSQL with Drizzle ORM

## API Endpoints

### POST /api/vcards
Create a new VCard and generate a shortcode. **Requires password for future editing.**

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "phone": "+1-555-123-4567",
  "password": "mySecurePassword",
  "company": "Acme Inc.",
  "jobTitle": "Software Engineer"
}
```

**Response:**
```json
{
  "id": "uuid",
  "shortCode": "abc123XY",
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "phone": "+1-555-123-4567",
  "password": "mySecurePassword",
  "company": "Acme Inc.",
  "jobTitle": "Software Engineer"
}
```

### GET /api/vcards/:shortCode
Get VCard details by shortcode.

### GET /api/vcards/:shortCode/download
Download VCard as .vcf file.

### PUT /api/vcards/:shortCode
Update an existing VCard. **Requires password verification.** The shortcode remains unchanged.

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "phone": "+1-555-123-4567",
  "password": "mySecurePassword",
  "company": "Acme Inc.",
  "jobTitle": "Software Engineer"
}
```

**Returns:**
- 200: Successfully updated
- 401: Invalid password
- 404: VCard not found

## Routes

- `/` - Home page with VCard form and QR generator (with Manage button)
- `/admin` - Admin page to search and manage VCards by shortcode
- `/v/:shortCode` - View and download VCard page (shortlink)
- `/v/:shortCode/edit` - Edit existing VCard page (accessed from admin)

## Running the Project

The project uses `npm run dev` which starts both the Express backend and Vite frontend on port 5000.
