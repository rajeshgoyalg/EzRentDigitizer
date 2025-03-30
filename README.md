# EZPG - Rent Agreement OCR System

A web application for digitizing and managing rent agreements using OCR technology. Extract key information automatically and maintain a searchable database of agreements.

## Features

- PDF Upload & Processing
- OCR-based Text Extraction
- Data Validation Interface
- Searchable Agreement Database
- Agreement Preview
- Confidence Scoring

## Tech Stack

- Frontend: React + TypeScript + Vite
- Backend: Express.js
- Database: PostgreSQL (via Drizzle ORM)
- OCR: Tesseract.js
- UI Components: Shadcn/ui
- Styling: Tailwind CSS

## Prerequisites

1. Node.js v18+
2. PostgreSQL Database
3. Replit Account

## Setup Instructions

1. **Fork the Repl**
   - Open the project in Replit
   - Click "Fork" to create your copy

2. **Configure Database**
   Add the following secrets in Replit's Secrets Manager (Tools > Secrets):
   ```
   DATABASE_URL=postgresql://username:password@host:5432/database
   SESSION_SECRET=your-secure-session-secret
   ```

3. **Install Dependencies**
   The dependencies will be automatically installed when you run the project in Replit.

4. **Database Setup**
   Run the database migrations:
   ```bash
   npm run db:push
   ```

5. **Start Development Server**
   Click the "Run" button in Replit or run:
   ```bash
   npm run dev
   ```
   The server will start on port 5000.

## Project Structure

```
├── client/           # Frontend React application
├── server/           # Express backend
├── shared/           # Shared types and schemas
├── public/           # Static assets
└── uploads/          # Uploaded files storage
```

## Key Features Documentation

### File Upload
- Supports PDF documents
- Optional image preview upload
- Automatic thumbnail generation

### OCR Processing
- Extracts key agreement details
- Confidence scoring for extracted fields
- Text position highlighting

### Data Management
- Validation interface for extracted data
- Search functionality
- Agreement history tracking

## Environment Variables

Required secrets (add via Replit Secrets):

- `DATABASE_URL`: PostgreSQL connection string
- `SESSION_SECRET`: Secret for session management

## API Endpoints

- `GET /api/agreements`: List all agreements
- `GET /api/agreements/recent`: Get recent agreements
- `POST /api/agreements/upload`: Upload new agreement
- `GET /api/agreements/:id`: Get specific agreement
- `PUT /api/agreements/:id/validate`: Update agreement data

## Production Deployment

The application is automatically deployed through Replit's deployment system.

## Development Notes

- Use TypeScript for type safety
- Follow existing code patterns
- Maintain proper error handling
- Keep OCR processing asynchronous

## License

MIT License