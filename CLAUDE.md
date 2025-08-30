# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

### Running the Application
```bash
npm run dev          # Start development server on port 3000
npm run build        # Build for production
npm run start        # Start production server
make start           # Alternative: start development server
```

### Testing
```bash
npm test             # Run tests using Bun runtime
make test            # Alternative: run tests
```

Tests use a custom testing framework built with Bun and Chai. Test files are automatically discovered from `src/tests/` directory. The test runner is implemented in `src/classes/Tester.ts`.

## Architecture Overview

This is a Next.js 15 application using the App Router pattern with a file management system backed by MongoDB and AWS S3.

### Core Stack
- **Framework**: Next.js 15.1.6 with App Router
- **Language**: TypeScript 5
- **Database**: MongoDB with custom abstraction layer
- **Storage**: AWS S3 for file storage
- **Styling**: TailwindCSS + HeroUI component library
- **Testing**: Custom Bun-based test runner with Chai assertions

### Key Architectural Patterns

**API Routes Structure**: Located in `src/app/(core)/(files)/api/` using route groups for organization:
- `/api/files/*` - File management operations
- `/api/file/[fileId]/*` - Individual file operations

**Data Layer**: Custom MongoDB abstraction in `src/mongo-collections/` with:
- Schema validation using JSON Schema
- Type-safe collection interfaces
- Collections: `CoreFile`, `User`

**Service Layer**: Business logic in `src/services/`:
- `FileService` - S3 operations and file management
- `MongoService` - Database connection management

**File Upload Flow**:
1. Client requests presigned URL from `/api/files/presigned-url`
2. Client uploads directly to S3 using presigned URL
3. File metadata stored in MongoDB
4. Files served through `/files/[fileName]` route

### Environment Configuration

Required environment variables (see `.env.template`):
```
MONGODB_URI=             # MongoDB connection string
AWS_ACCESS_KEY_ID=       # AWS credentials for S3
AWS_SECRET_ACCESS_KEY=   
AWS_REGION=              
S3_BUCKET_NAME=          # S3 bucket for file storage
```

### Authentication Status

**IMPORTANT**: Authentication has been recently removed from this codebase. API routes currently have temporary open access with TODO comments indicating auth needs to be re-implemented. The previous Kinde authentication integration was removed in recent commits.

### Testing Approach

Tests are located in `src/tests/` and use a custom framework:
- Test files must export a default async function
- Tests are discovered and run automatically
- Use `this.expect()` for assertions (Chai syntax)
- Run with Bun runtime for performance

Example test structure:
```typescript
export default async function testSomething(this: Tester) {
  this.expect(value).to.equal(expected);
}
```