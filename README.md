# Bwira — Backend Service

The backend engine powering **Bwira**, a real-time messaging and social media platform built with Node.js, Express, MongoDB, and Socket.io using functional JavaScript and modern ES Modules (`type: "module"`).

---

## Table of Contents
1. [Core Features](#core-features)
2. [System Architecture](#system-architecture)
3. [Project Directory Structure](#project-directory-structure)
4. [Database Schema Design](#database-schema-design)
5. [Real-Time Socket.io Events](#real-time-socketio-events)
6. [REST API & Swagger Documentation](#rest-api--swagger-documentation)
7. [Installation & Environment Setup](#installation--environment-setup)

---

## Core Features

- **Authentication & Security:** User registration and login with password hashing (`bcryptjs`) and stateless JWT authentication (`jsonwebtoken`).
- **Real-Time 1-on-1 & Group Messaging:** Instant bi-directional communication powered by Socket.io rooms with MongoDB message persistence.
- **Group Chat Management:** Create groups, rename group rooms, and add or remove participants dynamically.
- **Voice Notes & File Sharing:** Multi-part media upload handling (`multer`) supporting audio blobs (`.webm`, `.mp3`, `.wav`), images, and documents.
- **Social Feed (Posts):** Create text/media posts, toggle likes, and post nested comments.
- **24-Hour Statuses (Stories):** Ephemeral media updates leveraging MongoDB's native TTL (Time-To-Live) index to automatically delete documents after 24 hours (`86400s`).
- **Live Presence & Typing Indicators:** Real-time online status tracking and room-scoped typing events.

---

## System Architecture

Bwira utilizes a **Hybrid Event-Driven & RESTful Architecture** running on a single unified HTTP server instance: