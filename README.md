# Model Context Protocol (MCP) Implementation

This project implements a Model Context Protocol server and client for managing user data. It provides a framework for AI-powered applications with tools for user management.

## Project Structure

```
├── src/
│   ├── client.ts       # MCP client implementation
│   ├── server.ts       # MCP server with tools implementation
│   └── data/
│       └── users.json  # User database
```

## Features

- MCP server implementation with custom tools
- User management functionality
- TypeScript implementation

## Prerequisites

- Node.js
- TypeScript

## Installation

```bash
# Install dependencies
npm install
```

## Available Scripts

- `npm run server:build` - Build the server
- `npm run server:build:watch` - Build the server in watch mode
- `npm run server:dev` - Run the server in development mode
- `npm run server:inspect` - Run the server with inspector
- `npm run client:dev` - Run the client in development mode

## Technologies Used

- TypeScript
- Model Context Protocol SDK
- Node.js
